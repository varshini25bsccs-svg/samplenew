import React, { useState } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSamples } from '../context/SampleContext';
import { getDelayedSamples } from '../services/delayAlertService';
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

function DelayedSampleCard({ sample, isNew, onPress, onAcknowledge }) {
  return (
    <TouchableOpacity
      style={styles.alertCard}
      onPress={() => onPress(sample)}
      activeOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={`Delayed sample ${sample.sampleId}, ${sample.testType}, delayed by ${sample.delayDuration}, stage ${sample.currentStage}`}
    >
      {/* Prominent red warning stripe */}
      <View style={styles.warningStripe} />

      <View style={styles.cardBody}>
        {/* Header: Red warning icon + Sample ID + Delayed Pill */}
        <View style={styles.cardTopRow}>
          <View style={styles.idRow}>
            <View style={styles.warningIcon}>
              <Text style={styles.warningIconText}>!</Text>
            </View>
            <Text style={styles.sampleId}>{sample.sampleId}</Text>
          </View>

          <View style={styles.badgeGroup}>
            {isNew ? (
              <View style={styles.newPill}>
                <Text style={styles.newPillText}>NEW</Text>
              </View>
            ) : null}
            <View style={styles.delayedPill}>
              <Text style={styles.delayedPillText}>DELAYED</Text>
            </View>
          </View>
        </View>

        {/* Test Type */}
        <Text style={styles.testType}>{sample.testType}</Text>

        {/* Delay Duration Highlight */}
        <View style={styles.durationBanner}>
          <Text style={styles.durationLabel}>DELAY DURATION</Text>
          <Text style={styles.durationValue}>
            Overdue by {sample.delayDuration}
          </Text>
        </View>

        {/* Stage & Action Row */}
        <View style={styles.footerRow}>
          <View style={styles.stageBlock}>
            <Text style={styles.stageLabel}>Current Processing Stage</Text>
            <Text style={styles.stageValue}>{sample.currentStage}</Text>
          </View>

          {isNew ? (
            <TouchableOpacity
              style={styles.ackButton}
              onPress={() => onAcknowledge(sample.delayEventKey)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Acknowledge delay alert for ${sample.sampleId}`}
            >
              <Text style={styles.ackButtonText}>Acknowledge</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.viewChevron}>Details ›</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function DelayedAlertsScreen({ navigation }) {
  const {
    samples,
    unacknowledgedDelayKeys,
    acknowledgeDelayAlert,
    checkForDelayedSamples,
  } = useSamples();

  const [lastChecked, setLastChecked] = useState(() => new Date());
  const delayedSamples = getDelayedSamples(samples, lastChecked);

  const handleRefresh = () => {
    setLastChecked(new Date());
    checkForDelayedSamples();
  };

  const handleOpenDetails = (sample) => {
    navigation?.navigate('SampleDetails', {
      sampleId: sample.sampleId,
      sample,
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />

      <FlatList
        data={delayedSamples}
        keyExtractor={(item) => item.delayEventKey || item.sampleId}
        contentContainerStyle={[
          styles.listContent,
          delayedSamples.length === 0 && styles.listContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View
            style={[
              styles.summaryBanner,
              delayedSamples.length > 0
                ? styles.summaryBannerDanger
                : styles.summaryBannerOk,
            ]}
          >
            <View style={styles.summaryTopRow}>
              <View style={styles.summaryTextBlock}>
                <Text
                  style={[
                    styles.summaryTitle,
                    delayedSamples.length > 0
                      ? styles.summaryTitleDanger
                      : styles.summaryTitleOk,
                  ]}
                >
                  {delayedSamples.length > 0
                    ? `${delayedSamples.length} Delayed ${
                        delayedSamples.length === 1 ? 'Sample' : 'Samples'
                      }`
                    : 'No Delayed Samples'}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {delayedSamples.length > 0
                    ? 'Active specimens exceeding expected completion time.'
                    : 'All active samples are within target turnaround time.'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.refreshPill}
                onPress={handleRefresh}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Refresh delay alerts"
              >
                <Text style={styles.refreshPillText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <DelayedSampleCard
            sample={item}
            isNew={unacknowledgedDelayKeys?.has(item.delayEventKey)}
            onPress={handleOpenDetails}
            onAcknowledge={acknowledgeDelayAlert}
          />
        )}
        ListEmptyComponent={
          <View style={[theme.commonStyles.card, styles.emptyCard]}>
            <View style={styles.okCircle}>
              <Text style={styles.okCheck}>✓</Text>
            </View>
            <Text style={styles.emptyTitle}>All Samples On Track</Text>
            <Text style={styles.emptySubtitle}>
              Completed reports are automatically excluded from delay alerts.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  summaryBanner: {
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  summaryBannerDanger: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  summaryBannerOk: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  summaryTextBlock: {
    flex: 1,
    paddingRight: spacing.md,
  },
  summaryTitle: {
    ...typography.h3,
    marginBottom: 2,
  },
  summaryTitleDanger: {
    color: colors.dangerDark,
  },
  summaryTitleOk: {
    color: colors.successDark,
  },
  summarySubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  refreshPill: {
    backgroundColor: colors.card,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
  },
  refreshPillText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.medium,
    borderColor: colors.dangerBorder,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  warningStripe: {
    width: 6,
    backgroundColor: colors.danger,
  },
  cardBody: {
    flex: 1,
    padding: spacing.base,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  warningIcon: {
    width: 22,
    height: 22,
    borderRadius: borderRadius.full,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  warningIconText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.extrabold,
    color: colors.white,
  },
  sampleId: {
    ...typography.sampleId,
    color: colors.dangerDark,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newPill: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginRight: spacing.xs,
  },
  newPillText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.warningDark,
  },
  delayedPill: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
  },
  delayedPillText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.dangerDark,
    letterSpacing: 0.4,
  },
  testType: {
    ...typography.title,
    marginBottom: spacing.sm,
  },
  durationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  durationLabel: {
    ...typography.overline,
    color: colors.dangerDark,
  },
  durationValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.danger,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  stageBlock: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  stageLabel: {
    ...typography.caption,
    color: colors.mutedText,
    marginBottom: 2,
  },
  stageValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  ackButton: {
    backgroundColor: colors.card,
    borderColor: colors.danger,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  ackButtonText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.dangerDark,
  },
  viewChevron: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.danger,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xl,
  },
  okCircle: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  okCheck: {
    fontSize: 22,
    fontWeight: fontWeights.bold,
    color: colors.successDark,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
  },
});
