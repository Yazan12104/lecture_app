import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomSheet,
  Button,
  ErrorState,
  Header,
  IconButton,
  Screen,
  Text,
  TextField,
} from '@/shared/components';
import {
  readReadingProgress,
  writeReadingProgress,
} from '@/shared/store/readingProgress';
import {
  radii,
  shadows,
  spacing,
  useThemedStyles,
  type ThemeColors,
} from '@/shared/theme';
import type { PdfContentType } from '@/shared/types';

import { readerCopy } from '../copy';
import { preparePdfDocument } from '../lib/pdfAssets';
import {
  materialKindForType,
  PdfUnavailableError,
  type ReaderMaterialKind,
} from '../lib/pdfSource';

type PdfViewerScreenProps = {
  contentId: string;
  type: PdfContentType;
  title?: string;
  subjectName?: string;
};

type Phase = 'loading' | 'ready' | 'error';

type ViewerMessage = {
  type?: string;
  message?: string;
  ratio?: number;
  page?: number;
  pages?: number;
};

type PageInfo = {
  current: number;
  total: number;
};

/**
 * Blocks screenshots and screen recordings while the document is open.
 *
 * On Android this sets FLAG_SECURE on the window, which also blanks the PDF in
 * the recent-apps preview. The hook is mounted only on native platforms: the
 * web build has no screen-capture API and would log an unavailability error.
 */
function ScreenCaptureGuard() {
  usePreventScreenCapture('pdf-viewer');
  return null;
}

export function PdfViewerScreen({
  contentId,
  type,
  title,
  subjectName,
}: PdfViewerScreenProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView<object>>(null);
  const lastPercent = useRef(0);
  const restoredRef = useRef(false);
  const latestRatioRef = useRef(0);
  const hasScrolledRef = useRef(false);
  const lastSavedAtRef = useRef(0);

  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const [storedRatio, setStoredRatio] = useState(0);
  const [storedRatioFor, setStoredRatioFor] = useState<string | null>(null);
  const [uri, setUri] = useState<string | null>(null);
  const [directoryUri, setDirectoryUri] = useState<string | null>(null);
  const [errorReason, setErrorReason] =
    useState<PdfUnavailableError['reason']>('network');
  const [pageInfo, setPageInfo] = useState<PageInfo>({ current: 1, total: 0 });
  const [jumpOpen, setJumpOpen] = useState(false);
  const [pageInput, setPageInput] = useState('');
  const [pageError, setPageError] = useState('');

  const kind: ReaderMaterialKind = materialKindForType(type);
  const isWeb = Platform.OS === 'web';

  const saveProgress = useCallback(
    (ratio: number) => {
      void writeReadingProgress({
        contentId,
        type,
        title: title ?? readerCopy.fallbackTitle,
        subjectName,
        ratio,
      });
    },
    [contentId, subjectName, title, type]
  );

  // Restore the position saved by a previous visit, if there is one.
  useEffect(() => {
    let active = true;
    restoredRef.current = false;
    hasScrolledRef.current = false;
    latestRatioRef.current = 0;

    void readReadingProgress(contentId).then((entry) => {
      if (!active) return;
      setStoredRatio(entry?.ratio ?? 0);
      setStoredRatioFor(contentId);
    });

    return () => {
      active = false;
    };
  }, [contentId]);

  const storedProgressLoaded = storedRatioFor === contentId;

  useEffect(() => {
    if (phase !== 'ready' || !storedProgressLoaded || restoredRef.current) {
      return;
    }
    restoredRef.current = true;
    hasScrolledRef.current = true;

    if (storedRatio > 0.01) {
      webViewRef.current?.injectJavaScript(
        `window.__pdfRestore && window.__pdfRestore(${storedRatio}); true;`
      );
    }

    // Opening a document makes it the most recent one, even before scrolling.
    saveProgress(storedRatio);
  }, [phase, saveProgress, storedProgressLoaded, storedRatio]);

  // Persist the final position even if the last throttled write is pending.
  useEffect(() => {
    return () => {
      if (hasScrolledRef.current) {
        void writeReadingProgress({
          contentId,
          type,
          title: title ?? readerCopy.fallbackTitle,
          subjectName,
          ratio: latestRatioRef.current,
        });
      }
    };
  }, [contentId, subjectName, title, type]);

  useEffect(() => {
    if (isWeb) return;

    let active = true;
    lastPercent.current = 0;

    void (async () => {
      try {
        const prepared = await preparePdfDocument({
          kind,
          id: contentId,
          onProgress: (percent) => {
            if (!active || percent === lastPercent.current) return;
            lastPercent.current = percent;
            setProgress(percent);
          },
        });

        if (!active) return;
        setProgress(100);
        setDirectoryUri(prepared.directoryUri);
        setUri(prepared.uri);
      } catch (error) {
        if (!active) return;
        setErrorReason(
          error instanceof PdfUnavailableError ? error.reason : 'network'
        );
        setPhase('error');
      }
    })();

    return () => {
      active = false;
    };
  }, [attempt, contentId, isWeb, kind]);

  const handleMessage = (event: WebViewMessageEvent) => {
    let message: ViewerMessage;
    try {
      message = JSON.parse(event.nativeEvent.data) as ViewerMessage;
    } catch {
      return;
    }

    if (message.type === 'ready') {
      setPhase('ready');
      setPageInfo({
        current:
          typeof message.page === 'number' && message.page > 0
            ? Math.trunc(message.page)
            : 1,
        total:
          typeof message.pages === 'number' && message.pages > 0
            ? Math.trunc(message.pages)
            : 0,
      });
      return;
    }

    if (message.type === 'page') {
      setPageInfo((current) => ({
        current:
          typeof message.page === 'number' && message.page > 0
            ? Math.trunc(message.page)
            : current.current,
        total:
          typeof message.pages === 'number' && message.pages > 0
            ? Math.trunc(message.pages)
            : current.total,
      }));
      return;
    }

    if (message.type === 'progress') {
      const ratio =
        typeof message.ratio === 'number' ? message.ratio : 0;
      latestRatioRef.current = Math.min(Math.max(ratio, 0), 1);
      hasScrolledRef.current = true;

      const now = Date.now();
      if (now - lastSavedAtRef.current >= 2000) {
        lastSavedAtRef.current = now;
        saveProgress(latestRatioRef.current);
      }
      return;
    }

    if (message.type === 'error') {
      setErrorReason('network');
      setPhase('error');
    }
  };

  const rotate = () => {
    webViewRef.current?.injectJavaScript(
      'window.__pdfRotate && window.__pdfRotate(); true;'
    );
  };

  const openPageJump = () => {
    if (pageInfo.total < 2) return;
    setPageInput('');
    setPageError('');
    setJumpOpen(true);
  };

  const closePageJump = () => {
    setJumpOpen(false);
    setPageError('');
    Keyboard.dismiss();
  };

  const submitPageJump = () => {
    const target = Number.parseInt(pageInput.trim(), 10);
    if (
      !Number.isFinite(target) ||
      target < 1 ||
      target > pageInfo.total
    ) {
      setPageError(readerCopy.invalidPage(pageInfo.total));
      return;
    }

    webViewRef.current?.injectJavaScript(
      `window.__pdfGoToPage && window.__pdfGoToPage(${target}); true;`
    );
    setPageInfo((current) => ({ ...current, current: target }));
    closePageJump();
  };

  const retry = () => {
    setPhase('loading');
    setProgress(0);
    setUri(null);
    setDirectoryUri(null);
    setErrorReason('network');
    restoredRef.current = false;
    setStoredRatio(latestRatioRef.current);
    setPageInfo({ current: 1, total: 0 });
    setJumpOpen(false);
    setPageError('');
    setAttempt((value) => value + 1);
  };

  const loadingLabel =
    progress >= 100
      ? readerCopy.preparing
      : progress > 0
        ? readerCopy.downloading(progress)
        : readerCopy.loading;

  const errorContent =
    errorReason === 'locked'
      ? {
          title: readerCopy.lockedTitle,
          body: readerCopy.lockedBody,
          retry: undefined,
        }
      : errorReason === 'missing'
        ? {
            title: readerCopy.missingTitle,
            body: readerCopy.missingBody,
            retry: undefined,
          }
        : {
            title: readerCopy.errorTitle,
            body: readerCopy.errorBody,
            retry,
          };

  if (isWeb) {
    return (
      <Screen style={styles.screen}>
        <Header
          title={title ?? readerCopy.fallbackTitle}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.body}>
          <ErrorState
            title={readerCopy.webUnsupportedTitle}
            body={readerCopy.webUnsupportedBody}
          />
        </View>
      </Screen>
    );
  }

  return (
    <>
      <Screen style={styles.screen}>
        <ScreenCaptureGuard />
        <Header
          title={title ?? readerCopy.fallbackTitle}
          onBack={() => navigation.goBack()}
          right={
            <IconButton
              icon="refresh-outline"
              label={readerCopy.rotate}
              tone="onDark"
              disabled={phase !== 'ready'}
              onPress={rotate}
            />
          }
        />

        <View style={[styles.body, { paddingBottom: insets.bottom }]}>
          {phase === 'error' ? (
            <View style={styles.errorWrap}>
              <ErrorState
                title={errorContent.title}
                body={errorContent.body}
                onRetry={errorContent.retry}
              />
            </View>
          ) : (
            <>
              {uri && directoryUri ? (
                <WebView<object>
                  ref={webViewRef}
                  source={{ uri }}
                  originWhitelist={['*']}
                  javaScriptEnabled
                  domStorageEnabled={false}
                  allowFileAccess
                  allowFileAccessFromFileURLs
                  allowUniversalAccessFromFileURLs
                  allowingReadAccessToURL={directoryUri}
                  setBuiltInZoomControls
                  setDisplayZoomControls={false}
                  bounces={false}
                  overScrollMode="never"
                  onMessage={handleMessage}
                  onError={() => {
                    setErrorReason('network');
                    setPhase('error');
                  }}
                  style={styles.webView}
                />
              ) : null}

              {phase === 'loading' ? (
                <View style={styles.overlay}>
                  <ActivityIndicator
                    size="large"
                    color={colors.primaryStrong}
                  />
                  <Text
                    variant="bodyStrong"
                    color={colors.textMuted}
                    align="center"
                  >
                    {loadingLabel}
                  </Text>
                </View>
              ) : null}

              {phase === 'ready' && pageInfo.total > 0 ? (
                <View
                  pointerEvents="box-none"
                  style={[
                    styles.pageIndicatorWrap,
                    { bottom: insets.bottom + spacing.lg },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={readerCopy.pageOf(
                      pageInfo.current,
                      pageInfo.total
                    )}
                    accessibilityHint={
                      pageInfo.total > 1
                        ? readerCopy.jumpToPageHint(
                            pageInfo.current,
                            pageInfo.total
                          )
                        : undefined
                    }
                    accessibilityState={{ disabled: pageInfo.total < 2 }}
                    disabled={pageInfo.total < 2}
                    hitSlop={8}
                    onPress={openPageJump}
                    style={({ pressed }) => [
                      styles.pageIndicator,
                      pressed && styles.pageIndicatorPressed,
                    ]}
                  >
                    <Ionicons
                      name="document-text-outline"
                      size={16}
                      color={colors.text}
                    />
                    <Text variant="label" color={colors.text}>
                      {readerCopy.pageOf(
                        pageInfo.current,
                        pageInfo.total
                      )}
                    </Text>
                    {pageInfo.total > 1 ? (
                      <Ionicons
                        name="chevron-up-outline"
                        size={14}
                        color={colors.textMuted}
                      />
                    ) : null}
                  </Pressable>
                </View>
              ) : null}
            </>
          )}
        </View>
      </Screen>

      <BottomSheet
        visible={jumpOpen}
        onClose={closePageJump}
        title={readerCopy.jumpToPageTitle}
      >
        <View style={styles.jumpSheet}>
          <TextField
            label={readerCopy.pageNumberLabel}
            value={pageInput}
            onChangeText={(value) => {
              setPageInput(value.replace(/[^0-9]/g, ''));
              if (pageError) setPageError('');
            }}
            keyboardType="number-pad"
            returnKeyType="go"
            autoFocus
            maxLength={String(Math.max(pageInfo.total, 1)).length}
            hint={
              pageError
                ? undefined
                : readerCopy.pageNumberHint(pageInfo.total)
            }
            error={pageError || undefined}
            onSubmitEditing={submitPageJump}
            icon="document-text-outline"
          />
          <Button
            label={readerCopy.jumpAction}
            onPress={submitPageJump}
            fullWidth
          />
        </View>
      </BottomSheet>
    </>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      backgroundColor: colors.navy,
    },
    body: {
      flex: 1,
      backgroundColor: colors.surfaceSunken,
    },
    webView: {
      flex: 1,
      backgroundColor: colors.surfaceSunken,
    },
    overlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      padding: spacing.xxl,
      backgroundColor: colors.surfaceSunken,
    },
    pageIndicatorWrap: {
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    pageIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      minHeight: 44,
      paddingHorizontal: spacing.md,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      ...shadows.md,
    },
    pageIndicatorPressed: {
      opacity: 0.85,
    },
    jumpSheet: {
      gap: spacing.md,
      paddingBottom: spacing.sm,
    },
    errorWrap: {
      flex: 1,
      justifyContent: 'center',
    },
  })
