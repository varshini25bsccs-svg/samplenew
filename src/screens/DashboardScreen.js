import React, { useMemo } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSamples } from '../context/SampleContext';
import {
  buildWorkflowSections,
  getDashboardCounts,
} from '../utils/workflowSections';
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

const DAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const TONE_PALETTE = {
  primary: {
    color: colors.primary,
    text: colors.primaryDark,
    soft: colors.primarySoft,
    border: colors.primaryBorder,
  },
  warning: {
    color: colors.warning,
    text: colors.warningDark,
    soft: colors.warningSoft,
    border: colors.warningBorder,
  },
  info: {
    color: colors.info,
    text: colors.infoDark,
    soft: colors.infoSoft,
    border: colors.infoBorder,
  },
  secondary: {
    color: colors.secondary,
    text: colors.secondaryDark,
    soft: colors.secondarySoft,
    border: colors.secondaryBorder,
  },
  danger: {
    color: colors.danger,
    text: colors.dangerDark,
    soft: colors.dangerSoft,
    border: colors.dangerBorder,
  },
  success: {
    color: colors.success,
    text: colors.successDark,
    soft: colors.successSoft,
    border: colors.successBorder,
  },
};

function formatTodayDate(date = new Date()) {
  const dayName = DAYS[date.getDay()];
  const day = date.getDate();
  const monthName = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName}, ${day} ${monthName} ${year}`;
}

function getPriorityStyle(priority) {
  const key = String(priority || '').trim().toLowerCase();
  if (key === 'stat') {
    return {
      color: colors.dangerDark,
      background: colors.dangerSoft,
      border: colors.dangerBorder,
    };
  }
  if (key === 'urgent') {
    return {
      color: colors.warningDark,
      background: colors.warningSoft,
      border: colors.warningBorder,
    };
  }
  return {
    color: colors.secondaryDark,
    background: colors.secondarySoft,
    border: colors.secondaryBorder,
  };
}

function MetricCardIcon({ variant, color }) {
  if (variant === 'received') {
    return (
      <View style={styles.iconTube}>
        <View style={[styles.iconTubeCap, { backgroundColor: color }]} />
        <View style={[styles.iconTubeBody, { borderColor: color }]}>
          <View style={[styles.iconTubeFill, { backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  if (variant === 'progress') {
    return (
      <View style={[styles.iconRing, { borderColor: color }]}>
        <View style={[styles.iconDot, { backgroundColor: color }]} />
      </View>
    );
  }

  if (variant === 'delayed') {
    return (
      <View style={[styles.iconAlert, { borderColor: color }]}>
        <View style={[styles.iconAlertStem, { backgroundColor: color }]} />
        <View style={[styles.iconAlertDot, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View style={[styles.iconCheckCircle, { borderColor: color }]}>
      <View style={[styles.iconCheckMark, { borderColor: color }]} />
    </View>
  );
}

export default function DashboardScreen({ navigation, user, onLogout }) {
  const { samples } = useSamples();
  const staffName = user?.name || user?.email?.split('@')[0] || 'Lab Staff';
  const staffRole = user?.role || 'Laboratory Staff';

  const now = useMemo(() => new Date(), [samples]);
  const todayLabel = useMemo(() => formatTodayDate(now), [now]);
  const counts = useMemo(() => getDashboardCounts(samples, now), [samples, now]);
  const workflowSections = useMemo(
    () => buildWorkflowSections(samples, now),
    [samples, now]
  );

  const dashboardCards = [
    {
      key: 'received',
      title: 'Total Samples Received',
      shortLabel: 'View all',
      value: counts.total,
      filter: 'all',
      screenTitle: 'Registered Samples',
      color: colors.primary,
      softBg: colors.primarySoft,
      border: colors.primaryBorder,
    },
    {
      key: 'progress',
      title: 'Samples In Progress',
      shortLabel: 'Track active',
      value: counts.inProgress,
      filter: 'processing',
      screenTitle: 'Samples In Progress',
      color: colors.warning,
      softBg: colors.warningSoft,
      border: colors.warningBorder,
    },
    {
      key: 'delayed',
      title: 'Delayed Samples',
      shortLabel: 'Needs action',
      value: counts.delayed,
      filter: 'delayed',
      screenTitle: 'Delayed Sample Alerts',
      color: colors.danger,
      softBg: colors.dangerSoft,
      border: colors.dangerBorder,
    },
    {
      key: 'ready',
      title: 'Reports Ready',
      shortLabel: 'Open reports',
      value: counts.reportsReady,
      filter: 'completed',
      screenTitle: 'Completed Reports',
      color: colors.success,
      softBg: colors.successSoft,
      border: colors.successBorder,
    },
  ];

  const handleOpenSection = (filter, title) => {
    if (filter === 'delayed') {
      navigation?.navigate('DelayedAlerts');
      return;
    }
    if (filter === 'completed') {
      navigation?.navigate('Reports');
      return;
    }
    navigation?.navigate('Samples', { filter, title });
  };

  const handleOpenSample = (sample) => {
    navigation?.navigate('SampleDetails', {
      sampleId: sample.sampleId,
      sample,
    });
  };

  const handleConfirmLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out of LabLink?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            if (onLogout) {
              onLogout();
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Header Card */}
        <View style={[theme.commonStyles.card, styles.welcomeCard]}>
          <View style={styles.welcomeTopRow}>
            <View style={styles.welcomeTextBlock}>
              <Text style={styles.dateText}>{todayLabel}</Text>
              <Text style={styles.greeting}>Welcome, {staffName}</Text>
              <View style={styles.roleBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.roleBadgeText}>{staffRole}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.logoutPill}
              onPress={handleConfirmLogout}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Logout"
            >
              <Text style={styles.logoutPillText}>Logout</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.welcomeSubtext}>
            Monitor specimen turnaround, address delays, and deliver verified
            reports.
          </Text>
        </View>

        {/* Overview KPI Grid */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Laboratory Overview</Text>
          <TouchableOpacity
            onPress={() => handleOpenSection('all', 'Registered Samples')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="View all samples"
          >
            <Text style={styles.sectionAction}>View All ›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardsGrid}>
          {dashboardCards.map((card) => (
            <TouchableOpacity
              key={card.key}
              style={[styles.metricCard, { borderTopColor: card.color }]}
              onPress={() => handleOpenSection(card.filter, card.screenTitle)}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel={`${card.title}: ${card.value}`}
            >
              <View style={styles.metricTopRow}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: card.softBg,
                      borderColor: card.border,
                    },
                  ]}
                >
                  <MetricCardIcon variant={card.key} color={card.color} />
                </View>
                <Text style={styles.cardChevron}>›</Text>
              </View>

              <Text style={[styles.metricValue, { color: card.color }]}>
                {card.value}
              </Text>
              <Text style={styles.metricTitle}>{card.title}</Text>
              <Text style={[styles.metricHint, { color: card.color }]}>
                {card.shortLabel}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Navigation Section */}
        <Text style={[styles.sectionTitle, styles.quickSectionTitle]}>
          Quick Navigation
        </Text>
        <View style={styles.quickListCard}>
          <TouchableOpacity
            style={styles.quickRow}
            onPress={() => navigation?.navigate('BarcodeScanner')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Scan Sample Barcode"
          >
            <View
              style={[styles.quickDot, { backgroundColor: colors.primary }]}
            />
            <View style={styles.quickTextBlock}>
              <Text style={styles.quickTitle}>Scan Sample Barcode</Text>
              <Text style={styles.quickSubtitle}>
                Use camera or manual Sample ID lookup
              </Text>
            </View>
            <Text style={styles.quickChevron}>›</Text>
          </TouchableOpacity>

          <View style={styles.quickDivider} />

          <TouchableOpacity
            style={styles.quickRow}
            onPress={() => navigation?.navigate('Samples')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Open Registered Samples"
          >
            <View
              style={[styles.quickDot, { backgroundColor: colors.secondary }]}
            />
            <View style={styles.quickTextBlock}>
              <Text style={styles.quickTitle}>All Registered Samples</Text>
              <Text style={styles.quickSubtitle}>
                Search, filter, or add new specimens
              </Text>
            </View>
            <Text style={styles.quickChevron}>›</Text>
          </TouchableOpacity>

          <View style={styles.quickDivider} />

          <TouchableOpacity
            style={styles.quickRow}
            onPress={() => navigation?.navigate('Reports')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Open Verified Reports"
          >
            <View
              style={[styles.quickDot, { backgroundColor: colors.success }]}
            />
            <View style={styles.quickTextBlock}>
              <Text style={styles.quickTitle}>Verified Reports & Delivery</Text>
              <Text style={styles.quickSubtitle}>
                Publish verified reports to patients
              </Text>
            </View>
            <Text style={styles.quickChevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Workflow Sections (empty sections hidden automatically) */}
        {workflowSections.map((section) => {
          const palette = TONE_PALETTE[section.tone] || TONE_PALETTE.primary;

          return (
            <View key={section.key} style={styles.workflowSection}>
              <View style={styles.workflowHeader}>
                <View style={styles.workflowTitleRow}>
                  <View
                    style={[
                      styles.workflowAccentDot,
                      { backgroundColor: palette.color },
                    ]}
                  />
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                </View>

                <View
                  style={[
                    styles.countBadge,
                    {
                      backgroundColor: palette.soft,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text style={[styles.countBadgeText, { color: palette.text }]}>
                    {section.count}
                  </Text>
                </View>
              </View>

              {section.samples.map((sample) => {
                const priorityStyle = getPriorityStyle(sample.priority);

                return (
                  <TouchableOpacity
                    key={sample.sampleId}
                    style={[
                      styles.sampleRowCard,
                      { borderColor: palette.border },
                    ]}
                    onPress={() => handleOpenSample(sample)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={`${section.title} sample ${sample.sampleId}, ${sample.testType}, priority ${sample.priority}`}
                  >
                    <View
                      style={[
                        styles.sampleStripe,
                        { backgroundColor: palette.color },
                      ]}
                    />
                    <View style={styles.sampleBody}>
                      <View style={styles.sampleTopRow}>
                        <Text
                          style={[
                            styles.sampleIdText,
                            { color: palette.text },
                          ]}
                        >
                          {sample.sampleId}
                        </Text>

                        <View
                          style={[
                            styles.priorityTag,
                            {
                              backgroundColor: priorityStyle.background,
                              borderColor: priorityStyle.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.priorityTagText,
                              { color: priorityStyle.color },
                            ]}
                          >
                            {String(sample.priority || 'Routine').toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.sampleTestName} numberOfLines={1}>
                        {sample.testType}
                      </Text>

                      <View style={styles.sampleBottomRow}>
                        <Text style={styles.sampleMeta} numberOfLines={1}>
                          {sample.currentStage}
                        </Text>
                        <Text
                          style={[
                            styles.sampleDueText,
                            {
                              color: sample.completionInfo?.isOverdue
                                ? colors.danger
                                : sample.completionInfo?.isCompleted
                                ? colors.successDark
                                : colors.mutedText,
                            },
                          ]}
                        >
                          {sample.completionInfo?.summaryText || '—'}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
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
  welcomeCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  welcomeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  welcomeTextBlock: {
    flex: 1,
    paddingRight: spacing.md,
  },
  dateText: {
    ...typography.caption,
    color: colors.secondaryDark,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  greeting: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.success,
    marginRight: 6,
  },
  roleBadgeText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.primaryDark,
  },
  logoutPill: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  logoutPillText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.dangerDark,
  },
  divider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  welcomeSubtext: {
    ...typography.bodySmall,
    color: colors.mutedText,
    lineHeight: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.title,
  },
  sectionAction: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  metricCard: {
    width: '48.2%',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.border,
    borderTopWidth: 3.5,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  metricTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: borderRadius.md,
    borderWidth: borders.thin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardChevron: {
    fontSize: 20,
    fontWeight: fontWeights.semibold,
    color: colors.placeholder,
    lineHeight: 20,
  },
  metricValue: {
    fontSize: 30,
    fontWeight: fontWeights.extrabold,
    lineHeight: 34,
    marginBottom: spacing.xs,
  },
  metricTitle: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    lineHeight: 18,
    minHeight: 36,
    marginBottom: spacing.xs,
  },
  metricHint: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
  },
  iconTube: {
    alignItems: 'center',
  },
  iconTubeCap: {
    width: 10,
    height: 4,
    borderRadius: 1.5,
    marginBottom: 1,
  },
  iconTubeBody: {
    width: 9,
    height: 14,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    borderWidth: 1.5,
    borderTopWidth: 0,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  iconTubeFill: {
    width: '100%',
    height: '58%',
    opacity: 0.75,
  },
  iconRing: {
    width: 18,
    height: 18,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
  },
  iconAlert: {
    width: 18,
    height: 18,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconAlertStem: {
    width: 2,
    height: 6,
    borderRadius: 1,
    marginBottom: 1.5,
  },
  iconAlertDot: {
    width: 2.5,
    height: 2.5,
    borderRadius: borderRadius.full,
  },
  iconCheckCircle: {
    width: 18,
    height: 18,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCheckMark: {
    width: 8,
    height: 5,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '-45deg' }, { translateY: -1 }],
  },
  quickSectionTitle: {
    marginBottom: spacing.md,
  },
  quickListCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.xl,
    ...shadows.xs,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
  },
  quickDot: {
    width: 10,
    height: 10,
    borderRadius: borderRadius.full,
    marginRight: spacing.md,
  },
  quickTextBlock: {
    flex: 1,
  },
  quickTitle: {
    ...typography.bodyBold,
    fontSize: fontSizes.md,
  },
  quickSubtitle: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: 2,
  },
  quickChevron: {
    fontSize: 20,
    color: colors.placeholder,
    fontWeight: fontWeights.semibold,
  },
  quickDivider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginLeft: spacing.base + 10 + spacing.md,
  },
  workflowSection: {
    marginBottom: spacing.lg,
  },
  workflowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  workflowTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workflowAccentDot: {
    width: 9,
    height: 9,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
  },
  countBadge: {
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 2,
    minWidth: 28,
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
  },
  sampleRowCard: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    borderWidth: borders.thin,
    overflow: 'hidden',
    marginBottom: spacing.sm,
    ...shadows.xs,
  },
  sampleStripe: {
    width: 4,
  },
  sampleBody: {
    flex: 1,
    padding: spacing.md,
  },
  sampleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  sampleIdText: {
    ...typography.sampleId,
    fontSize: fontSizes.xs,
  },
  priorityTag: {
    borderRadius: borderRadius.xs,
    borderWidth: borders.thin,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  priorityTagText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    letterSpacing: 0.4,
  },
  sampleTestName: {
    ...typography.bodyMedium,
    fontSize: fontSizes.md,
    marginBottom: 4,
  },
  sampleBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sampleMeta: {
    ...typography.caption,
    color: colors.mutedText,
    flex: 1,
    paddingRight: spacing.sm,
  },
  sampleDueText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
});
