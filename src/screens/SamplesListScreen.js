import React, { useMemo } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { filterSamples, MOCK_SAMPLES } from '../data/mockSamples';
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

const FILTER_META = {
  all: {
    subtitle: 'All specimens received by the laboratory today.',
    accentColor: colors.primary,
    accentSoft: colors.primarySoft,
    accentBorder: colors.primaryBorder,
  },
  processing: {
    subtitle: 'Specimens currently undergoing analysis or review.',
    accentColor: colors.warning,
    accentSoft: colors.warningSoft,
    accentBorder: colors.warningBorder,
  },
  delayed: {
    subtitle: 'Specimens past their target turnaround time.',
    accentColor: colors.danger,
    accentSoft: colors.dangerSoft,
    accentBorder: colors.dangerBorder,
  },
  completed: {
    subtitle: 'Verified diagnostic reports ready for delivery.',
    accentColor: colors.success,
    accentSoft: colors.successSoft,
    accentBorder: colors.successBorder,
  },
};

function getStatusBadge(status) {
  if (status === 'delayed') {
    return {
      label: 'Delayed',
      color: colors.dangerDark,
      background: colors.dangerSoft,
      border: colors.dangerBorder,
    };
  }
  if (status === 'completed') {
    return {
      label: 'Report Ready',
      color: statusColors.completed.color,
      background: statusColors.completed.background,
      border: statusColors.completed.border,
    };
  }
  return {
    label: 'In Progress',
    color: statusColors.processing.color,
    background: statusColors.processing.background,
    border: statusColors.processing.border,
  };
}

function SampleItemCard({ sample }) {
  const badge = getStatusBadge(sample.status);
  const isUrgent = sample.priority === 'stat' || sample.priority === 'urgent';

  return (
    <View style={[theme.commonStyles.card, styles.sampleCard]}>
      <View style={styles.cardTopRow}>
        <Text style={styles.sampleId}>{sample.id}</Text>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: badge.background,
              borderColor: badge.border,
            },
          ]}
        >
          <Text style={[styles.statusBadgeText, { color: badge.color }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      <Text style={styles.testName}>{sample.testName}</Text>
      <Text style={styles.patientLine}>
        {sample.patientName} · {sample.department}
      </Text>

      <View style={styles.cardDivider} />

      <View style={styles.metaRow}>
        <View>
          <Text style={styles.metaLabel}>Received</Text>
          <Text style={styles.metaValue}>{sample.receivedAt}</Text>
        </View>
        <View>
          <Text style={styles.metaLabel}>Target Due</Text>
          <Text
            style={[
              styles.metaValue,
              sample.status === 'delayed' && { color: colors.danger },
            ]}
          >
            {sample.dueAt}
          </Text>
        </View>
        <View style={styles.priorityBlock}>
          <Text style={styles.metaLabel}>Priority</Text>
          <Text
            style={[
              styles.metaValue,
              isUrgent && { color: colors.dangerDark },
            ]}
          >
            {sample.priority.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function SamplesListScreen({ route }) {
  const filter = route?.params?.filter || 'all';
  const meta = FILTER_META[filter] || FILTER_META.all;

  const samples = useMemo(() => filterSamples(MOCK_SAMPLES, filter), [filter]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <FlatList
        data={samples}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View
            style={[
              styles.summaryBanner,
              {
                backgroundColor: meta.accentSoft,
                borderColor: meta.accentBorder,
              },
            ]}
          >
            <Text style={[styles.summaryCount, { color: meta.accentColor }]}>
              {samples.length} {samples.length === 1 ? 'Sample' : 'Samples'}
            </Text>
            <Text style={styles.summarySubtitle}>{meta.subtitle}</Text>
          </View>
        }
        renderItem={({ item }) => <SampleItemCard sample={item} />}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No samples found</Text>
            <Text style={styles.emptyText}>
              There are currently no specimens in this section.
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
  summaryBanner: {
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  summaryCount: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    marginBottom: 2,
  },
  summarySubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  sampleCard: {
    marginBottom: spacing.md,
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    ...shadows.xs,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sampleId: {
    ...typography.sampleId,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
  },
  statusBadgeText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  testName: {
    ...typography.title,
    marginBottom: 2,
  },
  patientLine: {
    ...typography.bodySmall,
    color: colors.mutedText,
  },
  cardDivider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityBlock: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    ...typography.caption,
    color: colors.mutedText,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
  },
});
