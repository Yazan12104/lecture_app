import { useMemo, useState } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { RadiantPhoto, Text } from '@/shared/components';
import { spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { authCopy } from '../copy';
import {
  byDistance,
  clamp01,
  foldPosition,
  LOOP_DIRECTION,
  perSlideFocus,
} from '../loopMotion';
import { useLoopPager } from '../useLoopPager';
import type { WelcomeSlide } from '../welcomeSlides';

type WelcomeCarouselProps = {
  position: Animated.Value;
  slides: WelcomeSlide[];
};

// The photo circle, as a share of the screen width, capped. (Was 0.74 / 300;
// scaled down by 10%.)
const PHOTO_WIDTH_RATIO = 0.74 * 0.9;
const PHOTO_MAX_SIZE = 300 * 0.9;

const TEXT_BLOCK_HEIGHT = 132;
const DOTS_HEIGHT = 26;
const PHOTO_TO_TEXT_GAP = spacing.lg;

const mod = (value: number, count: number) => ((value % count) + count) % count;

/**
 * Looping, draggable showcase: one round, glowing photo and one app feature at
 * a time. While dragging, the photo drifts at half the finger's speed and
 * swells in or out, the text slides at full speed and fades sooner, so the two
 * layers separate like a camera move instead of one slab sliding over.
 */
export function WelcomeCarousel({ position, slides }: WelcomeCarouselProps) {
  const { width } = useWindowDimensions();
  const photoSize = Math.min(Math.round(width * PHOTO_WIDTH_RATIO), PHOTO_MAX_SIZE);
  const count = slides.length;

  // Only the settled slide and its two neighbours are mounted.
  const [settled, setSettled] = useState(0);
  const pager = useLoopPager(position, width, setSettled);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-10, 10])
        .failOffsetY([-24, 24])
        .onStart(() => pager.begin())
        .onUpdate((event) => pager.drag(event.translationX))
        .onEnd((event) => pager.release(event.translationX, event.velocityX))
        .runOnJS(true),
    [pager],
  );

  const current = slides[mod(settled, count)];
  const height = photoSize + PHOTO_TO_TEXT_GAP + TEXT_BLOCK_HEIGHT + DOTS_HEIGHT;

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={{ width, height }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={authCopy.welcome.carouselLabel}
        accessibilityValue={{ text: `${current.title}. ${current.caption}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'increment') pager.step(1);
          if (event.nativeEvent.actionName === 'decrement') pager.step(-1);
        }}
      >
        {[settled - 1, settled, settled + 1].map((page) => (
          <SlidePanel
            key={page}
            page={page}
            slide={slides[mod(page, count)]}
            position={position}
            width={width}
            photoSize={photoSize}
          />
        ))}

        <Dots position={position} count={count} />
      </View>
    </GestureDetector>
  );
}

type SlidePanelProps = {
  page: number;
  slide: WelcomeSlide;
  position: Animated.Value;
  width: number;
  photoSize: number;
};

function SlidePanel({ page, slide, position, width, photoSize }: SlidePanelProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const style = useMemo(() => {
    const photoX = LOOP_DIRECTION * width * 0.5;
    const textX = LOOP_DIRECTION * width * 0.9;

    return {
      photo: {
        opacity: byDistance(position, page, (d) => clamp01(1 - Math.abs(d) * 1.35)),
        transform: [
          { translateX: byDistance(position, page, (d) => d * photoX) },
          { scale: byDistance(position, page, (d) => 1 - 0.18 * Math.min(Math.abs(d), 1)) },
        ],
      },
      text: {
        opacity: byDistance(position, page, (d) => clamp01(1 - Math.abs(d) * 2)),
        transform: [
          { translateX: byDistance(position, page, (d) => d * textX) },
          { translateY: byDistance(position, page, (d) => 14 * Math.min(Math.abs(d), 1)) },
        ],
      },
    };
  }, [position, page, width]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.photo, style.photo]}>
        <RadiantPhoto
          source={slide.photo}
          size={photoSize}
          color={slide.tone}
          intensity={1.2}
          breathing
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.text,
          { top: photoSize + PHOTO_TO_TEXT_GAP },
          style.text,
        ]}
      >
        <Text variant="title" color={colors.textOnDark} align="center">
          {slide.title}
        </Text>
        <Text variant="body" color={colors.textOnDarkMuted} align="center">
          {slide.caption}
        </Text>
      </Animated.View>
    </View>
  );
}

function Dots({ position, count }: { position: Animated.Value; count: number }) {
  const { styles } = useThemedStyles(createStyles);
  const dots = useMemo(() => {
    const folded = foldPosition(position, count);
    return Array.from({ length: count }, (_, index) => ({
      scaleX: perSlideFocus(folded, count, index, 1, 3.4),
      opacity: perSlideFocus(folded, count, index, 0.35, 1),
    }));
  }, [position, count]);

  return (
    <View pointerEvents="none" style={styles.dots}>
      {dots.map((dot, index) => (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            { opacity: dot.opacity, transform: [{ scaleX: dot.scaleX }] },
          ]}
        />
      ))}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    photo: {
      alignItems: 'center',
    },
    text: {
      position: 'absolute',
      start: spacing.xl,
      end: spacing.xl,
      gap: spacing.sm,
      alignItems: 'center',
    },
    dots: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.md,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.textOnDark,
    },
  })
