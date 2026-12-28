import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  borderRadius,
  borders,
  colors,
  fontSizes,
  fontWeights,
  layout,
  spacing,
  typography,
} from '../theme/theme';

const AppTextInput = forwardRef(function AppTextInput(
  {
    label,
    value,
    onChangeText,
    placeholder,
    error,
    helperText,
    secureTextEntry = false,
    showPasswordToggle = false,
    editable = true,
    containerStyle,
    inputContainerStyle,
    inputStyle,
    onFocus,
    onBlur,
    accessibilityLabel,
    ...rest
  },
  ref
) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordHidden, setIsPasswordHidden] = useState(true);

  const shouldMask = secureTextEntry && (!showPasswordToggle || isPasswordHidden);
  const hasError = Boolean(error);

  const handleFocus = (event) => {
    setIsFocused(true);
    if (onFocus) {
      onFocus(event);
    }
  };

  const handleBlur = (event) => {
    setIsFocused(false);
    if (onBlur) {
      onBlur(event);
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          hasError && styles.inputWrapperError,
          !editable && styles.inputWrapperDisabled,
          inputContainerStyle,
        ]}
      >
        <TextInput
          ref={ref}
          style={[
            styles.input,
            !editable && styles.inputDisabled,
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={shouldMask}
          editable={editable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={accessibilityLabel || label}
          {...rest}
        />

        {secureTextEntry && showPasswordToggle ? (
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => setIsPasswordHidden((prev) => !prev)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordHidden ? 'Show password' : 'Hide password'
            }
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.toggleText}>
              {isPasswordHidden ? 'Show' : 'Hide'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {hasError ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
});

export default AppTextInput;

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.inputHeight,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  inputWrapperFocused: {
    borderColor: colors.borderFocus,
    borderWidth: borders.medium,
  },
  inputWrapperError: {
    borderColor: colors.danger,
    borderWidth: borders.medium,
    backgroundColor: colors.dangerSoft,
  },
  inputWrapperDisabled: {
    backgroundColor: colors.disabledBackground,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: fontSizes.base,
    color: colors.text,
    paddingVertical: 0,
  },
  inputDisabled: {
    color: colors.mutedText,
  },
  toggleButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primarySoft,
    marginLeft: spacing.sm,
  },
  toggleText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  errorText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.danger,
    marginTop: spacing.xs,
  },
  helperText: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});
