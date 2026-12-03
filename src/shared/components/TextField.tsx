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
import { colors, fontFamily, radii, spacing } from "@/shared/theme";

import type { IoniconName } from "./Button";
import { Text } from "./Text";

type TextFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps["keyboardType"];
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoComplete?: TextInputProps["autoComplete"];
  textContentType?: TextInputProps["textContentType"];
  returnKeyType?: TextInputProps["returnKeyType"];
  multiline?: boolean;
  maxLength?: number;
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
  placeholder,
  secureTextEntry = false,
  keyboardType,
  autoCapitalize = "none",
  autoComplete,
  textContentType,
  returnKeyType,
  multiline = false,
  maxLength,
  editable = true,
  autoFocus = false,
  accessibilityLabel,
  icon,
  onSubmitEditing,
  onBlur,
  style,
  testID,
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const isSecret = secureTextEntry && !revealed;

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
          focused && styles.fieldFocused,
          Boolean(error) && styles.fieldError,
          !editable && styles.fieldDisabled,
        ]}
      >
        {icon ? (
          <Ionicons name={icon} size={20} color={colors.textMuted} />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          onSubmitEditing={onSubmitEditing}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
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

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing.sm,
  },
  field: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
  },
  fieldMultiline: {
    minHeight: 120,
    alignItems: "flex-start",
    paddingTop: 12,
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
    paddingVertical: 14,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 26,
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
});
