import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import theme, {
  borderRadius,
  borders,
  colors,
  fontSizes,
  fontWeights,
  layout,
  shadows,
  spacing,
  statusColors,
  typography,
} from '../theme/theme';

const SUMMARY_METRICS = [
  {
    key: 'collected',
    label: 'Collected Today',
    value: '24',
    accent: statusColors.collected,
  },
  {
    key: 'processing',
    label: 'In Processing',
    value: '9',
    accent: statusColors.processing,
  },
  {
    key: 'completed',
    label: 'Reports Ready',
    value: '13',
    accent: statusColors.completed,
  },
  {
    key: 'critical',
    label: 'Urgent / Flagged',
    value: '2',
    accent: statusColors.critical,
  },
];

export default function DashboardScreen({ user, onLogout }) {
  const displayName = user?.name || user?.email?.split('@')[0] || 'Lab Staff';
  const displayRole = user?.role || 'Laboratory Staff';

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Staff greeting card */}
        <View style={[theme.commonStyles.card, styles.heroCard]}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroTextBlock}>
              <Text style={styles.overline}>ACTIVE SESSION</Text>
              <Text style={styles.greeting}>Hello, {displayName}</Text>
              <Text style={styles.roleText}>{displayRole}</Text>
            </View>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>Online</Text>
            </View>
          </View>
          <View style={styles.heroDivider} />
          <Text style={styles.heroSubtitle}>
            Overview of today&apos;s diagnostic specimens and report pipeline.
          </Text>
        </View>

        {/* Summary metric grid */}
        <Text style={styles.sectionTitle}>Lab Snapshot</Text>
        <View style={styles.metricsGrid}>
          {SUMMARY_METRICS.map((item) => (
            <View
              key={item.key}
              style={[
                styles.metricCard,
                { borderTopColor: item.accent.color },
              ]}
            >
              <Text style={[styles.metricValue, { color: item.accent.color }]}>
                {item.value}
              </Text>
              <Text style={styles.metricLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Placeholder card for upcoming sample tracking modules */}
        <View style={[theme.commonStyles.card, styles.placeholderCard]}>
          <Text style={styles.placeholderTitle}>
            Sample Tracking Modules Coming Next
          </Text>
          <Text style={styles.placeholderBody}>
            Barcode scanning, specimen registration, chain-of-custody updates,
            and report delivery will appear here as we build the next steps.
          </Text>
        </View>

        {/* Sign out button */}
        <AppButton
          title="Logout"
          variant="outline"
          onPress={onLogout}
          style={styles.logoutButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  heroCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroTextBlock: {
    flex: 1,
    paddingRight: spacing.md,
  },
  overline: {
    ...typography.overline,
    color: colors.secondaryDark,
    marginBottom: spacing.xs,
  },
  greeting: {
    ...typography.h2,
    marginBottom: 2,
  },
  roleText: {
    ...typography.bodySmall,
    color: colors.mutedText,
    fontWeight: fontWeights.medium,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.success,
    marginRight: spacing.xs + 1,
  },
  activeBadgeText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.successDark,
  },
  heroDivider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  heroSubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  metricCard: {
    width: '48.2%',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.border,
    borderTopWidth: 3,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.xs,
  },
  metricValue: {
    fontSize: fontSizes.xxxl,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.xs,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.mutedText,
    fontWeight: fontWeights.medium,
  },
  placeholderCard: {
    backgroundColor: colors.surfaceTint,
    borderColor: colors.primaryBorder,
    marginBottom: spacing.xl,
  },
  placeholderTitle: {
    ...typography.bodyBold,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  placeholderBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  logoutButton: {
    borderColor: colors.danger,
  },
});
