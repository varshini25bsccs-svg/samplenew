import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import SampleBarcode from '../components/SampleBarcode';
import { getStatusStyle } from '../components/SampleCard';
import { useSamples } from '../context/SampleContext';
import { SAMPLE_STAGE_LIST } from '../models/sample';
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

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatDateTime(value) {
  if (!value) {
    return '—';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }
  const day = parsed.getDate();
  const month = MONTHS_SHORT[parsed.getMonth()];
  const year = parsed.getFullYear();
  const hours24 = parsed.getHours();
  const minutes = String(parsed.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${day} ${month} ${year}, ${hours12}:${minutes} ${period}`;
}

function getPriorityStyle(priority) {
  const normalized = String(priority || '').toLowerCase();
  if (normalized === 'stat') {
    return {
      color: colors.dangerDark,
      background: colors.dangerSoft,
      border: colors.dangerBorder,
    };
  }
  if (normalized === 'urgent') {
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

function DetailRow({ label, value, monospace = false }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          monospace && styles.detailValueMono,
        ]}
      >
        {value || '—'}
      </Text>
    </View>
  );
}

export default function SampleDetailsScreen({ route }) {
  const { getSampleById } = useSamples();
  const routeSample = route?.params?.sample;
  const sampleId = route?.params?.sampleId || routeSample?.sampleId;
  const sample = (sampleId ? getSampleById(sampleId) : null) || routeSample;

  if (!sample) {
    return (
      <View style={styles.emptyScreen}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Sample Not Found</Text>
          <Text style={styles.emptySubtitle}>
            The requested specimen record could not be located.
          </Text>
        </View>
      </View>
    );
  }

  const statusTheme = getStatusStyle(sample.sampleStatus);
  const priorityTheme = getPriorityStyle(sample.priority);
  const currentStageIndex = Math.max(
    0,
    SAMPLE_STAGE_LIST.findIndex(
      (stage) => stage.toLowerCase() === String(sample.currentStage).toLowerCase()
    )
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Status & Identity Header Card */}
        <View style={[theme.commonStyles.card, styles.headerCard]}>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: statusTheme.background,
                  borderColor: statusTheme.border,
                },
              ]}
            >
              <View
                style={[styles.statusDot, { backgroundColor: statusTheme.dot }]}
              />
              <Text style={[styles.statusText, { color: statusTheme.color }]}>
                {statusTheme.label}
              </Text>
            </View>

            <View
              style={[
                styles.priorityBadge,
                {
                  backgroundColor: priorityTheme.background,
                  borderColor: priorityTheme.border,
                },
              ]}
            >
              <Text
                style={[styles.priorityText, { color: priorityTheme.color }]}
              >
                {String(sample.priority || 'Routine').toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.testType}>{sample.testType}</Text>
          <Text style={styles.patientReference}>{sample.patientReference}</Text>
        </View>

        {/* Generated Unique Barcode Card */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <Text style={styles.sectionOverline}>SPECIMEN BARCODE (CODE 128)</Text>
          <SampleBarcode
            value={sample.barcodeNumber}
            sampleId={sample.sampleId}
            height={72}
            barWidth={1.6}
          />
        </View>

        {/* Current Processing Stage Pipeline */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <Text style={styles.sectionOverline}>CURRENT PROCESSING STAGE</Text>
          <Text style={styles.currentStageHighlight}>{sample.currentStage}</Text>

          <View style={styles.pipelineList}>
            {SAMPLE_STAGE_LIST.map((stage, index) => {
              const isCompleted = index < currentStageIndex;
              const isCurrent = index === currentStageIndex;
              const isLast = index === SAMPLE_STAGE_LIST.length - 1;

              return (
                <View key={stage} style={styles.pipelineItem}>
                  <View style={styles.pipelineRail}>
                    <View
                      style={[
                        styles.stageDot,
                        isCompleted && styles.stageDotCompleted,
                        isCurrent && styles.stageDotCurrent,
                      ]}
                    />
                    {!isLast ? (
                      <View
                        style={[
                          styles.stageConnector,
                          isCompleted && styles.stageConnectorCompleted,
                        ]}
                      />
                    ) : null}
                  </View>

                  <View style={styles.stageTextBlock}>
                    <Text
                      style={[
                        styles.stageLabel,
                        isCompleted && styles.stageLabelCompleted,
                        isCurrent && styles.stageLabelCurrent,
                      ]}
                    >
                      {stage}
                    </Text>
                    <Text style={styles.stageState}>
                      {isCompleted
                        ? 'Completed'
                        : isCurrent
                        ? 'Active stage'
                        : 'Pending'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Specimen Details Card */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <Text style={styles.sectionOverline}>SPECIMEN DETAILS</Text>
          <DetailRow label="Sample ID" value={sample.sampleId} monospace />
          <DetailRow
            label="Barcode Number"
            value={sample.barcodeNumber}
            monospace
          />
          <DetailRow
            label="Patient Reference"
            value={sample.patientReference}
          />
          <DetailRow label="Test Type" value={sample.testType} />
          <DetailRow
            label="Collection Date"
            value={formatDateTime(sample.collectionDate)}
          />
          <DetailRow
            label="Received Date"
            value={formatDateTime(sample.receivedDate)}
          />
          <DetailRow
            label="Expected Completion"
            value={formatDateTime(sample.expectedCompletionTime)}
          />
          <DetailRow
            label="Created Date"
            value={formatDateTime(sample.createdDate)}
          />
          {sample.notes ? (
            <View style={styles.notesBlock}>
              <Text style={styles.detailLabel}>Additional Notes</Text>
              <Text style={styles.notesText}>{sample.notes}</Text>
            </View>
          ) : null}
        </View>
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
  headerCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: borderRadius.full,
    marginRight: 6,
  },
  statusText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.xs,
    borderWidth: borders.thin,
  },
  priorityText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    letterSpacing: 0.6,
  },
  testType: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  patientReference: {
    ...typography.bodySmall,
    color: colors.mutedText,
  },
  sectionCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.base,
    ...shadows.xs,
  },
  sectionOverline: {
    ...typography.overline,
    color: colors.mutedText,
    marginBottom: spacing.md,
  },
  currentStageHighlight: {
    ...typography.title,
    color: colors.primary,
    marginBottom: spacing.md,
  },
  pipelineList: {
    paddingLeft: spacing.xs,
  },
  pipelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pipelineRail: {
    alignItems: 'center',
    width: 20,
    marginRight: spacing.md,
  },
  stageDot: {
    width: 12,
    height: 12,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderStrong,
    marginTop: 4,
  },
  stageDotCompleted: {
    backgroundColor: colors.success,
  },
  stageDotCurrent: {
    width: 14,
    height: 14,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.primaryBorder,
    marginTop: 3,
  },
  stageConnector: {
    width: 2,
    height: 28,
    backgroundColor: colors.border,
  },
  stageConnectorCompleted: {
    backgroundColor: colors.success,
  },
  stageTextBlock: {
    flex: 1,
    paddingBottom: spacing.md,
  },
  stageLabel: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    color: colors.mutedText,
  },
  stageLabelCompleted: {
    color: colors.text,
  },
  stageLabelCurrent: {
    color: colors.primaryDark,
    fontWeight: fontWeights.bold,
  },
  stageState: {
    ...typography.caption,
    color: colors.placeholder,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
    borderBottomWidth: borders.hairline,
    borderBottomColor: colors.divider,
  },
  detailLabel: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    flex: 0.44,
    paddingRight: spacing.sm,
  },
  detailValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    flex: 0.56,
    textAlign: 'right',
  },
  detailValueMono: {
    ...typography.sampleId,
    fontSize: fontSizes.sm,
    textAlign: 'right',
  },
  notesBlock: {
    paddingTop: spacing.md,
  },
  notesText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  emptyScreen: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.dangerBorder,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.danger,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
  },
});
