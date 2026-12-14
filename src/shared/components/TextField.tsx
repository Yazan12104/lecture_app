import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { commonCopy } from "@/shared/copy";
import { useKeyboardScrollOnFocus } from "@/shared/hooks";
import { fontFamily, radii, spacing, useTheme, useThemedStyles, type ThemeColors } from '@/shared/theme';

import type { IoniconName } from "./Button";
import { Text } from "./Text";

type TextFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  hint?: string;
  error?: string;
  /** Red border without a message, for fields whose feedback is shown elsewhere. */
  invalid?: boolean;
  /** Green border and check mark once the value passes validation. */
  success?: boolean;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps["keyboardType"];
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  returnKeyType?: TextInputProps["returnKeyType"];
  multiline?: boolean;
  maxLength?: number;
  /**
   * Extra px to keep visible below the field while the keyboard is open, for
   * feedback rendered under it (for example a password checklist).
   */
  keyboardClearance?: number;
  editable?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  icon?: IoniconName;
  onSubmitEditing?: () => void;
  onBlur?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function TextField({
  value,
  onChangeText,
  label,
  hint,
  error,
  invalid = false,
  success = false,
  placeholder,
  secureTextEntry = false,
  keyboardType,
  autoCapitalize = "none",
  autoComplete,
  textContentType,
  returnKeyType,
  multiline = false,
  maxLength,
  keyboardClearance,
  editable = true,
  autoFocus = false,
  accessibilityLabel,
  icon,
  onSubmitEditing,
  onBlur,
  style,
  testID,
}: TextFieldProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const { mode } = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const isSecret = secureTextEntry && !revealed;
  const revealAboveKeyboard = useKeyboardScrollOnFocus();
  const hasError = Boolean(error) || invalid;

  return (
    <View style={style}>
      {label ? (
        <Text variant="label" style={styles.label}>
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          success && !hasError && styles.fieldSuccess,
          focused && styles.fieldFocused,
          hasError && styles.fieldError,
          !editable && styles.fieldDisabled,
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={20} color={colors.textMuted} />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => {
            setFocused(true);
            revealAboveKeyboard?.(keyboardClearance);
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          onSubmitEditing={onSubmitEditing}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          keyboardAppearance={mode}
          secureTextEntry={isSecret}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          textContentType={textContentType}
          returnKeyType={returnKeyType}
          multiline={multiline}
          maxLength={maxLength}
          editable={editable}
          autoFocus={autoFocus}
          selectionColor={colors.primary}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          testID={testID}
          style={[styles.input, multiline && styles.inputMultiline]}
        />

        {success && !hasError ? (
          <Ionicons
            name="checkmark-circle"
            size={20}
            color={colors.success}
          />
        ) : null}

        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              revealed
                ? commonCopy.a11y.hidePassword
                : commonCopy.a11y.showPassword
            }
            hitSlop={10}
            onPress={() => setRevealed((current) => !current)}
          >
            <Ionicons
              name={revealed ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text
          variant="caption"
          color={colors.dangerStrong}
          style={styles.helper}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" style={styles.helper}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    label: {
      marginBottom: spacing.sm,
    },
    field: {
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radii.md,
      backgroundColor: colors.surface,
      paddingHorizontal: 12,
    },
    fieldMultiline: {
      minHeight: 108,
      alignItems: "flex-start",
      paddingTop: 10,
    },
    fieldSuccess: {
      borderColor: colors.success,
    },
    fieldFocused: {
      borderColor: colors.primary,
    },
    fieldError: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerSoft,
    },
    fieldDisabled: {
      backgroundColor: colors.surfaceMuted,
    },
    input: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 10,
      fontFamily: fontFamily.regular,
      fontSize: 15,
      lineHeight: 24,
      color: colors.text,
      textAlign: "right",
      writingDirection: "rtl",
    },
    inputMultiline: {
      minHeight: 96,
      textAlignVertical: "top",
    },
    helper: {
      marginTop: spacing.xs + 2,
    },
  })
