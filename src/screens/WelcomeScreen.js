import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import theme, {
  borderRadius,
  borders,
  colors,
  fontSizes,
  fontWeights,
  layout,
  shadows,
  spacing,
  typography,
} from '../theme/theme';

const BARCODE_PATTERN = [
  { width: 3, gap: 3 },
  { width: 1.5, gap: 2 },
  { width: 4, gap: 2 },
  { width: 2, gap: 4 },
  { width: 1.5, gap: 2 },
  { width: 3.5, gap: 3 },
  { width: 2, gap: 2 },
  { width: 4.5, gap: 3 },
  { width: 1.5, gap: 2 },
  { width: 2.5, gap: 3 },
  { width: 4, gap: 2 },
  { width: 1.5, gap: 2 },
  { width: 3, gap: 3 },
  { width: 2, gap: 2 },
  { width: 3.5, gap: 0 },
];

function LabBarcodeIllustration() {
  return (
    <View style={styles.illustrationWrapper}>
      {/* Soft decorative backdrop shapes */}
      <View style={styles.backdropCirclePrimary} />
      <View style={styles.backdropCircleSecondary} />

      {/* Main clinical sample tracking card */}
      <View style={styles.illustrationCard}>
        {/* Top row inside card: status indicator + sample label */}
        <View style={styles.illustrationHeader}>
          <View style={styles.brandMark}>
            <View style={styles.crossVertical} />
            <View style={styles.crossHorizontal} />
          </View>
          <View style={styles.verifiedPill}>
            <View style={styles.verifiedDot} />
            <Text style={styles.verifiedText}>ACTIVE</Text>
          </View>
        </View>

        {/* Center row: Test tube graphic + Barcode scanner graphic */}
        <View style={styles.illustrationBody}>
          {/* Minimalist laboratory test tube */}
          <View style={styles.tubeContainer}>
            <View style={styles.tubeCap} />
            <View style={styles.tubeNeck} />
            <View style={styles.tubeGlass}>
              <View style={styles.tubeTickRow}>
                <View style={styles.tubeTick} />
                <View style={styles.tubeTickShort} />
                <View style={styles.tubeTick} />
              </View>
              <View style={styles.tubeLiquid}>
                <View style={styles.tubeBubbleLarge} />
                <View style={styles.tubeBubbleSmall} />
              </View>
            </View>
          </View>

          {/* Barcode inside scanner viewfinder brackets */}
          <View style={styles.scannerBox}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />

            <View style={styles.barcodeRow}>
              {BARCODE_PATTERN.map((bar, index) => (
                <View
                  key={index}
                  style={[
                    styles.barcodeBar,
                    {
                      width: bar.width,
                      marginRight: bar.gap,
                      height: index % 4 === 0 ? 52 : 44,
                    },
                  ]}
                />
              ))}
            </View>

            {/* Teal diagnostic scan line */}
            <View style={styles.scanLine} />

            <Text style={styles.sampleCode}>LAB-2026-0482</Text>
          </View>
        </View>

        {/* Mini progress indicator bar showing sample pipeline */}
        <View style={styles.pipelineRow}>
          <View style={[styles.pipelineDot, styles.pipelineDotDone]} />
          <View style={[styles.pipelineTrack, styles.pipelineTrackDone]} />
          <View style={[styles.pipelineDot, styles.pipelineDotDone]} />
          <View style={[styles.pipelineTrack, styles.pipelineTrackActive]} />
          <View style={[styles.pipelineDot, styles.pipelineDotActive]} />
          <View style={styles.pipelineTrack} />
          <View style={styles.pipelineDot} />
        </View>
        <View style={styles.pipelineLabels}>
          <Text style={styles.pipelineLabel}>Collected</Text>
          <Text style={styles.pipelineLabel}>Received</Text>
          <Text style={[styles.pipelineLabel, styles.pipelineLabelActive]}>
            Testing
          </Text>
          <Text style={styles.pipelineLabel}>Report</Text>
        </View>
      </View>
    </View>
  );
}

export default function WelcomeScreen({
  onLoginPress,
  onRegisterPress,
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.container}>
          {/* Top category pill */}
          <View style={styles.topBadge}>
            <View style={styles.topBadgeDot} />
            <Text style={styles.topBadgeText}>
              DIAGNOSTIC SAMPLE TRACKING
            </Text>
          </View>

          {/* Hero Lab & Barcode Illustration */}
          <LabBarcodeIllustration />

          {/* Application Title & Tagline */}
          <View style={styles.brandSection}>
            <Text style={styles.appName}>
              Lab<Text style={styles.appNameAccent}>Link</Text>
            </Text>
            <Text style={styles.tagline}>
              Track Every Sample. Deliver Every Report.
            </Text>
            <Text style={styles.description}>
              Streamline specimen collection, barcode verification, and clinical
              reporting in one secure laboratory workspace.
            </Text>
          </View>

          {/* Compact capability chips */}
          <View style={styles.featureRow}>
            <View style={styles.featureChip}>
              <View style={[styles.featureDot, { backgroundColor: colors.primary }]} />
              <Text style={styles.featureText}>Barcode Scan</Text>
            </View>
            <View style={styles.featureChip}>
              <View style={[styles.featureDot, { backgroundColor: colors.secondary }]} />
              <Text style={styles.featureText}>Live Status</Text>
            </View>
            <View style={styles.featureChip}>
              <View style={[styles.featureDot, { backgroundColor: colors.success }]} />
              <Text style={styles.featureText}>Verified Reports</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[theme.commonStyles.buttonPrimary, styles.loginButton]}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Login to LabLink"
              onPress={onLoginPress}
            >
              <Text style={styles.loginButtonText}>Login</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[theme.commonStyles.buttonOutline, styles.registerButton]}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Register for LabLink"
              onPress={onRegisterPress}
            >
              <Text style={styles.registerButtonText}>Register</Text>
            </TouchableOpacity>
          </View>

          {/* Footer note */}
          <Text style={styles.footerText}>
            Clinical Diagnostics Suite · v1.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginTop: spacing.xs,
  },
  topBadgeDot: {
    width: 7,
    height: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary,
    marginRight: spacing.sm,
  },
  topBadgeText: {
    ...typography.overline,
    color: colors.secondaryDark,
  },
  illustrationWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
    paddingVertical: spacing.md,
    position: 'relative',
  },
  backdropCirclePrimary: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primarySoft,
    top: -6,
    left: '8%',
    opacity: 0.85,
  },
  backdropCircleSecondary: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondarySoft,
    bottom: -4,
    right: '8%',
    opacity: 0.9,
  },
  illustrationCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    borderWidth: borders.thin,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.md,
  },
  illustrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
  },
  brandMark: {
    width: 30,
    height: 30,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primarySoft,
    borderWidth: borders.thin,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  crossVertical: {
    position: 'absolute',
    width: 5,
    height: 15,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  crossHorizontal: {
    position: 'absolute',
    width: 15,
    height: 5,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  verifiedDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.success,
    marginRight: 5,
  },
  verifiedText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.successDark,
    letterSpacing: 0.6,
  },
  illustrationBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  tubeContainer: {
    alignItems: 'center',
    width: 62,
  },
  tubeCap: {
    width: 38,
    height: 14,
    borderRadius: borderRadius.xs,
    backgroundColor: colors.primary,
    marginBottom: 1,
  },
  tubeNeck: {
    width: 30,
    height: 8,
    backgroundColor: colors.borderLight,
    borderLeftWidth: borders.medium,
    borderRightWidth: borders.medium,
    borderColor: colors.borderStrong,
  },
  tubeGlass: {
    width: 34,
    height: 76,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
    borderWidth: borders.medium,
    borderTopWidth: 0,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  tubeTickRow: {
    position: 'absolute',
    top: 12,
    left: 0,
    alignItems: 'flex-start',
    zIndex: 2,
  },
  tubeTick: {
    width: 10,
    height: 1.5,
    backgroundColor: colors.mutedText,
    opacity: 0.55,
    marginBottom: 10,
  },
  tubeTickShort: {
    width: 6,
    height: 1.5,
    backgroundColor: colors.mutedText,
    opacity: 0.55,
    marginBottom: 10,
  },
  tubeLiquid: {
    width: '100%',
    height: '62%',
    backgroundColor: colors.secondary,
    opacity: 0.9,
    borderTopWidth: 2,
    borderTopColor: colors.secondaryLight,
    position: 'relative',
  },
  tubeBubbleLarge: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    opacity: 0.45,
    top: 10,
    right: 6,
  },
  tubeBubbleSmall: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    opacity: 0.55,
    top: 22,
    right: 13,
  },
  scannerBox: {
    flex: 1,
    marginLeft: spacing.base,
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderColor: colors.primary,
  },
  cornerTL: {
    top: 6,
    left: 6,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopLeftRadius: 3,
  },
  cornerTR: {
    top: 6,
    right: 6,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopRightRadius: 3,
  },
  cornerBL: {
    bottom: 6,
    left: 6,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomLeftRadius: 3,
  },
  cornerBR: {
    bottom: 6,
    right: 6,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomRightRadius: 3,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    marginBottom: spacing.xs + 2,
  },
  barcodeBar: {
    backgroundColor: colors.text,
    borderRadius: 1,
  },
  scanLine: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: 38,
    height: 2,
    backgroundColor: colors.secondaryLight,
    borderRadius: borderRadius.full,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 4,
    elevation: 2,
  },
  sampleCode: {
    ...typography.sampleId,
    fontSize: fontSizes.xs,
    color: colors.primaryDark,
  },
  pipelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
  pipelineDot: {
    width: 10,
    height: 10,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderStrong,
  },
  pipelineDotDone: {
    backgroundColor: colors.success,
  },
  pipelineDotActive: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    width: 12,
    height: 12,
  },
  pipelineTrack: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
  },
  pipelineTrackDone: {
    backgroundColor: colors.success,
  },
  pipelineTrackActive: {
    backgroundColor: colors.primaryLight,
  },
  pipelineLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pipelineLabel: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.medium,
    color: colors.mutedText,
  },
  pipelineLabelActive: {
    color: colors.primary,
    fontWeight: fontWeights.bold,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  appName: {
    fontSize: 38,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    letterSpacing: -0.8,
    marginBottom: spacing.xs,
  },
  appNameAccent: {
    color: colors.primary,
  },
  tagline: {
    ...typography.title,
    color: colors.secondaryDark,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 20,
  },
  featureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginHorizontal: spacing.xs,
    marginBottom: spacing.xs,
    ...shadows.xs,
  },
  featureDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    marginRight: spacing.xs + 2,
  },
  featureText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  actionsContainer: {
    width: '100%',
    maxWidth: 340,
    marginBottom: spacing.base,
  },
  loginButton: {
    width: '100%',
    height: 52,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  loginButtonText: {
    ...typography.button,
    color: colors.textInverse,
  },
  registerButton: {
    width: '100%',
    height: 52,
    borderWidth: borders.medium,
  },
  registerButtonText: {
    ...typography.button,
    color: colors.primary,
  },
  footerText: {
    ...typography.caption,
    color: colors.placeholder,
    textAlign: 'center',
  },
});
