import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import {
  borderRadius,
  borders,
  colors,
  fontSizes,
  layout,
  opacity,
  shadows,
  spacing,
  typography,
} from '../theme/theme';

const VARIANT_STYLES = {
  primary: {
    container: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
      borderWidth: borders.thin,
      ...shadows.sm,
    },
    text: {
      color: colors.textInverse,
    },
    spinnerColor: colors.textInverse,
  },
  secondary: {
    container: {
      backgroundColor: colors.secondary,
      borderColor: colors.secondary,
      borderWidth: borders.thin,
      ...shadows.sm,
    },
    text: {
      color: colors.textInverse,
    },
    spinnerColor: colors.textInverse,
  },
  outline: {
    container: {
      backgroundColor: colors.card,
      borderColor: colors.primary,
      borderWidth: borders.medium,
    },
    text: {
      color: colors.primary,
    },
    spinnerColor: colors.primary,
  },
  ghost: {
    container: {
      backgroundColor: colors.transparent,
      borderColor: colors.transparent,
      borderWidth: 0,
    },
    text: {
      color: colors.primary,
    },
    spinnerColor: colors.primary,
  },
  danger: {
    container: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
      borderWidth: borders.thin,
      ...shadows.xs,
    },
    text: {
      color: colors.textInverse,
    },
    spinnerColor: colors.textInverse,
  },
};

export default function AppButton({
  title,
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const variantTheme = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        size === 'sm' ? styles.sizeSm : styles.sizeMd,
        fullWidth && styles.fullWidth,
        variantTheme.container,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={opacity.pressed}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantTheme.spinnerColor} />
      ) : (
        <Text
          style={[
            styles.text,
            size === 'sm' && styles.textSm,
            variantTheme.text,
            textStyle,
          ]}
        >
          {title ?? children}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
  },
  sizeMd: {
    height: 52,
  },
  sizeSm: {
    height: layout.buttonHeightSm,
    paddingHorizontal: spacing.base,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: opacity.disabled,
  },
  text: {
    ...typography.button,
  },
  textSm: {
    fontSize: fontSizes.sm,
  },
});
