import { Platform, StyleSheet } from 'react-native';

/**
 * LabLink Design System Theme
 * Clean, high-contrast medical laboratory palette and reusable style tokens
 * for the diagnostic laboratory sample tracking application.
 */

export const colors = {
  // Core surfaces
  background: '#F4F7FA',
  backgroundAlt: '#EAF0F6',
  card: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  surfaceTint: '#F0F6FC',

  // Brand colors
  primary: '#0B5ED7', // Clinical primary blue
  primaryDark: '#084298',
  primaryLight: '#3B82F6',
  primarySoft: '#E7F1FF',
  primaryBorder: '#B6D4FE',

  secondary: '#0D9488', // Diagnostic secondary teal
  secondaryDark: '#0F766E',
  secondaryLight: '#14B8A6',
  secondarySoft: '#E6F7F5',
  secondaryBorder: '#99E2DA',

  // Typography colors
  text: '#0F172A',
  textSecondary: '#334155',
  mutedText: '#64748B',
  placeholder: '#94A3B8',
  textInverse: '#FFFFFF',

  // Borders & dividers
  border: '#E2E8F0',
  borderLight: '#EEF2F6',
  borderStrong: '#CBD5E1',
  borderFocus: '#0B5ED7',
  divider: '#E2E8F0',

  // Semantic status colors
  success: '#16A34A',
  successDark: '#15803D',
  successLight: '#22C55E',
  successSoft: '#ECFDF3',
  successBorder: '#BBF7D0',

  warning: '#EA580C',
  warningDark: '#C2410C',
  warningLight: '#F97316',
  warningSoft: '#FFF7ED',
  warningBorder: '#FED7AA',

  danger: '#DC2626',
  dangerDark: '#B91C1C',
  dangerLight: '#EF4444',
  dangerSoft: '#FEF2F2',
  dangerBorder: '#FECACA',

  info: '#0284C7',
  infoDark: '#0369A1',
  infoLight: '#38BDF8',
  infoSoft: '#F0F9FF',
  infoBorder: '#BAE6FD',

  // Utility & neutral tones
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(15, 23, 42, 0.45)',
  backdropLight: 'rgba(244, 247, 250, 0.85)',
  shadow: '#0F172A',
  disabled: '#CBD5E1',
  disabledBackground: '#F1F5F9',
  skeleton: '#E2E8F0',
};

/**
 * Semantic colors mapped to diagnostic laboratory sample lifecycle states.
 */
export const statusColors = {
  collected: {
    color: colors.primary,
    background: colors.primarySoft,
    border: colors.primaryBorder,
    label: 'Collected',
  },
  inTransit: {
    color: colors.infoDark,
    background: colors.infoSoft,
    border: colors.infoBorder,
    label: 'In Transit',
  },
  received: {
    color: colors.secondaryDark,
    background: colors.secondarySoft,
    border: colors.secondaryBorder,
    label: 'Received',
  },
  processing: {
    color: colors.warningDark,
    background: colors.warningSoft,
    border: colors.warningBorder,
    label: 'Processing',
  },
  pending: {
    color: colors.warning,
    background: colors.warningSoft,
    border: colors.warningBorder,
    label: 'Pending',
  },
  completed: {
    color: colors.successDark,
    background: colors.successSoft,
    border: colors.successBorder,
    label: 'Completed',
  },
  rejected: {
    color: colors.dangerDark,
    background: colors.dangerSoft,
    border: colors.dangerBorder,
    label: 'Rejected',
  },
  critical: {
    color: colors.danger,
    background: colors.dangerSoft,
    border: colors.dangerBorder,
    label: 'Critical',
  },
};

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
};

export const layout = {
  screenPadding: spacing.base,
  cardPadding: spacing.base,
  cardPaddingCompact: spacing.md,
  sectionGap: spacing.xl,
  itemGap: spacing.md,
  headerHeight: 56,
  tabBarHeight: 64,
  inputHeight: 48,
  buttonHeight: 48,
  buttonHeightSm: 38,
  minTouchTarget: 44,
  maxContentWidth: 640,
};

export const borderRadius = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 24,
  pill: 9999,
  full: 9999,
};

export const borders = {
  none: 0,
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  medium: 1.5,
  thick: 2,
};

export const fontSizes = {
  xxs: 10,
  xs: 12,
  sm: 13,
  md: 14,
  base: 15,
  lg: 16,
  xl: 18,
  xxl: 22,
  xxxl: 26,
  display: 32,
};

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const lineHeights = {
  tight: 16,
  xs: 18,
  sm: 20,
  base: 22,
  lg: 24,
  xl: 26,
  xxl: 30,
  xxxl: 34,
  display: 40,
};

export const letterSpacing = {
  tight: -0.4,
  snug: -0.2,
  normal: 0,
  wide: 0.4,
  wider: 0.8,
  widest: 1.2,
};

export const fontFamily = {
  regular: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
};

export const typography = {
  display: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.display,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.display,
    letterSpacing: letterSpacing.tight,
    color: colors.text,
  },
  h1: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.xxxl,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.xxxl,
    letterSpacing: letterSpacing.tight,
    color: colors.text,
  },
  h2: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.xxl,
    letterSpacing: letterSpacing.snug,
    color: colors.text,
  },
  h3: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.xl,
    letterSpacing: letterSpacing.snug,
    color: colors.text,
  },
  title: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.lg,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.sm,
    color: colors.mutedText,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.base,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.base,
    color: colors.text,
  },
  bodyMedium: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.base,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.base,
    color: colors.text,
  },
  bodyBold: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.base,
    color: colors.text,
  },
  bodySmall: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
  },
  label: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.xs,
    color: colors.textSecondary,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.tight,
    color: colors.mutedText,
  },
  overline: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    lineHeight: 14,
    letterSpacing: letterSpacing.wider,
    textTransform: 'uppercase',
    color: colors.mutedText,
  },
  button: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.sm,
    letterSpacing: letterSpacing.wide,
  },
  badge: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    lineHeight: 16,
    letterSpacing: letterSpacing.wide,
  },
  sampleId: {
    fontFamily: fontFamily.mono,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    lineHeight: lineHeights.sm,
    letterSpacing: letterSpacing.wide,
    color: colors.primaryDark,
  },
};

export const shadows = {
  none: {
    shadowColor: colors.transparent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const iconSizes = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const opacity = {
  disabled: 0.45,
  muted: 0.65,
  pressed: 0.8,
  overlay: 0.45,
};

export const zIndex = {
  base: 0,
  card: 1,
  sticky: 10,
  header: 20,
  dropdown: 30,
  modal: 40,
  toast: 50,
};

export const commonStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenPadded: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: layout.screenPadding,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: layout.cardPadding,
    borderWidth: borders.thin,
    borderColor: colors.border,
    ...shadows.sm,
  },
  cardCompact: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: layout.cardPaddingCompact,
    borderWidth: borders.thin,
    borderColor: colors.border,
    ...shadows.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  input: {
    height: layout.inputHeight,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.base,
    color: colors.text,
  },
  inputFocused: {
    borderColor: colors.borderFocus,
    borderWidth: borders.medium,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
  },
  buttonPrimary: {
    height: layout.buttonHeight,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    ...shadows.xs,
  },
  buttonSecondary: {
    height: layout.buttonHeight,
    backgroundColor: colors.secondary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    ...shadows.xs,
  },
  buttonOutline: {
    height: layout.buttonHeight,
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    borderWidth: borders.thin,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  shadowCard: {
    ...shadows.sm,
  },
  shadowFloating: {
    ...shadows.lg,
  },
});

export const theme = {
  colors,
  statusColors,
  spacing,
  layout,
  borderRadius,
  borders,
  fontSizes,
  fontWeights,
  lineHeights,
  letterSpacing,
  fontFamily,
  typography,
  shadows,
  iconSizes,
  opacity,
  zIndex,
  commonStyles,
};

export default theme;
