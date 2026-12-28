import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import SampleBarcode from '../components/SampleBarcode';
import { getStatusStyle } from '../components/SampleCard';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import {
  canTransitionStage,
  getNextAllowedStages,
  isAuthorizedReviewer,
  isAuthorizedToUpdateStage,
  isEligibleForReportDelivery,
  RESULT_VERIFICATION_STATUSES,
  SAMPLE_STAGE_LIST,
} from '../models/sample';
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

export default function SampleDetailsScreen({ navigation, route }) {
  const { user } = useAuth();
  const { getSampleById, updateSampleStage } = useSamples();

  const [transitionNote, setTransitionNote] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', message }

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
  const authorized = isAuthorizedToUpdateStage(user);
  const allowedNextStages = getNextAllowedStages(sample.currentStage);
  const nextStage = allowedNextStages[0] || null;
  const currentStageIndex = Math.max(
    0,
    SAMPLE_STAGE_LIST.findIndex(
      (stage) => stage.toLowerCase() === String(sample.currentStage).toLowerCase()
    )
  );
  const stageHistory = Array.isArray(sample.stageHistory)
    ? [...sample.stageHistory].reverse()
    : [];

  const handleStageUpdate = (targetStage) => {
    const result = updateSampleStage(
      sample.sampleId,
      targetStage,
      user,
      transitionNote
    );

    if (!result.success) {
      setFeedback({ type: 'error', message: result.error });
      return;
    }

    setTransitionNote('');
    setFeedback({
      type: 'success',
      message: `Stage updated to "${targetStage}" by ${result.entry.staffName}.`,
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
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
          <Text style={styles.sectionOverline}>
            SPECIMEN BARCODE (CODE 128)
          </Text>
          <SampleBarcode
            value={sample.barcodeNumber}
            sampleId={sample.sampleId}
            height={72}
            barWidth={1.6}
          />
        </View>

        {/* Update Sample Stage Controls */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionOverlineNoMargin}>
              UPDATE PROCESSING STAGE
            </Text>
            <View
              style={[
                styles.authPill,
                authorized ? styles.authPillOk : styles.authPillDenied,
              ]}
            >
              <Text
                style={[
                  styles.authPillText,
                  authorized
                    ? styles.authPillTextOk
                    : styles.authPillTextDenied,
                ]}
              >
                {authorized ? 'Authorised' : 'Read-Only'}
              </Text>
            </View>
          </View>

          {feedback ? (
            <View
              style={[
                styles.feedbackBanner,
                feedback.type === 'success'
                  ? styles.feedbackSuccess
                  : styles.feedbackError,
              ]}
              accessibilityRole="alert"
            >
              <Text
                style={[
                  styles.feedbackText,
                  feedback.type === 'success'
                    ? styles.feedbackTextSuccess
                    : styles.feedbackTextError,
                ]}
              >
                {feedback.message}
              </Text>
            </View>
          ) : null}

          {!nextStage ? (
            <View style={styles.completeBanner}>
              <Text style={styles.completeTitle}>Workflow Complete</Text>
              <Text style={styles.completeSubtitle}>
                This sample has reached the final stage: Report Delivered.
              </Text>
            </View>
          ) : !authorized ? (
            <Text style={styles.readonlyHint}>
              Signed in as {user?.role || 'Guest'}. Only authorised laboratory
              staff can advance sample stages.
            </Text>
          ) : (
            <View>
              <Text style={styles.nextStageLabel}>
                Next valid stage:{' '}
                <Text style={styles.nextStageHighlight}>{nextStage}</Text>
              </Text>
              <TextInput
                style={styles.noteInput}
                value={transitionNote}
                onChangeText={setTransitionNote}
                placeholder="Optional update note (e.g. QC passed, centrifuged)"
                placeholderTextColor={colors.placeholder}
                accessibilityLabel="Stage update note"
              />
              <AppButton
                title={`Advance to ${nextStage}`}
                onPress={() => handleStageUpdate(nextStage)}
                variant="primary"
              />
            </View>
          )}

          {/* Stage Transition Map (demonstrates valid vs prevented jumps) */}
          <Text style={styles.chipsHeading}>
            Tap a stage to transition (strict sequence enforced)
          </Text>
          <View style={styles.stageChipsWrap}>
            {SAMPLE_STAGE_LIST.map((stage, index) => {
              const isCompleted = index < currentStageIndex;
              const isCurrent = index === currentStageIndex;
              const isAllowedNext = canTransitionStage(
                sample.currentStage,
                stage
              );

              return (
                <TouchableOpacity
                  key={stage}
                  style={[
                    styles.stageChip,
                    isCompleted && styles.stageChipCompleted,
                    isCurrent && styles.stageChipCurrent,
                    isAllowedNext && styles.stageChipAllowed,
                  ]}
                  onPress={() => handleStageUpdate(stage)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`Stage ${index + 1}: ${stage}`}
                >
                  <Text
                    style={[
                      styles.stageChipText,
                      isCompleted && styles.stageChipTextCompleted,
                      isCurrent && styles.stageChipTextCurrent,
                      isAllowedNext && styles.stageChipTextAllowed,
                    ]}
                  >
                    {index + 1}. {stage}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 8-Stage Processing Workflow Timeline */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <Text style={styles.sectionOverline}>
            PROCESSING WORKFLOW (8 STAGES)
          </Text>
          <Text style={styles.currentStageHighlight}>
            {sample.currentStage}
          </Text>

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
                      {index + 1}. {stage}
                    </Text>
                    <Text style={styles.stageState}>
                      {isCompleted
                        ? 'Completed'
                        : isCurrent
                        ? 'Current stage'
                        : 'Pending'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Stage Update Audit History */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <Text style={styles.sectionOverline}>
            STAGE UPDATE HISTORY ({stageHistory.length})
          </Text>

          {stageHistory.length === 0 ? (
            <Text style={styles.emptyHistoryText}>
              No stage updates recorded yet.
            </Text>
          ) : (
            stageHistory.map((entry, idx) => (
              <View
                key={`${entry.stage}-${entry.timestamp}-${idx}`}
                style={[
                  styles.historyItem,
                  idx === stageHistory.length - 1 && styles.historyItemLast,
                ]}
              >
                <View style={styles.historyHeader}>
                  <Text style={styles.historyStage}>
                    {entry.previousStage
                      ? `${entry.previousStage} → ${entry.stage}`
                      : entry.stage}
                  </Text>
                  <Text style={styles.historyTime}>
                    {formatDateTime(entry.timestamp)}
                  </Text>
                </View>
                <Text style={styles.historyStaff}>
                  {entry.staffName} · {entry.staffRole}
                </Text>
                {entry.note ? (
                  <Text style={styles.historyNote}>{entry.note}</Text>
                ) : null}
              </View>
            ))
          )}
        </View>

        {/* Test Results Card */}
        <View style={[theme.commonStyles.card, styles.sectionCard]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionOverlineNoMargin}>TEST RESULTS</Text>
            {sample.testResult ? (
              <View
                style={[
                  styles.resultPendingPill,
                  sample.testResult.verificationStatus ===
                    RESULT_VERIFICATION_STATUSES.VERIFIED &&
                    styles.resultVerifiedPill,
                  sample.testResult.verificationStatus ===
                    RESULT_VERIFICATION_STATUSES.RETURNED &&
                    styles.resultReturnedPill,
                ]}
              >
                <Text
                  style={[
                    styles.resultPendingText,
                    sample.testResult.verificationStatus ===
                      RESULT_VERIFICATION_STATUSES.VERIFIED &&
                      styles.resultVerifiedText,
                    sample.testResult.verificationStatus ===
                      RESULT_VERIFICATION_STATUSES.RETURNED &&
                      styles.resultReturnedText,
                  ]}
                >
                  {sample.testResult.verificationStatus ||
                    RESULT_VERIFICATION_STATUSES.PENDING}
                </Text>
              </View>
            ) : null}
          </View>

          {sample.testResult ? (
            <View style={styles.resultSummaryBox}>
              <DetailRow
                label="Test Name"
                value={sample.testResult.testName}
              />
              <DetailRow
                label="Result Value"
                value={`${sample.testResult.resultValue} ${sample.testResult.measurementUnit}`}
              />
              <DetailRow
                label="Reference Range"
                value={sample.testResult.referenceRange}
              />
              <DetailRow
                label="Operator"
                value={`${sample.testResult.operatorName} (${sample.testResult.operatorRole})`}
              />
              <DetailRow
                label="Entered At"
                value={formatDateTime(sample.testResult.enteredAt)}
              />
              {sample.testResult.reviewerName ? (
                <DetailRow
                  label="Reviewer"
                  value={`${sample.testResult.reviewerName} (${formatDateTime(
                    sample.testResult.verifiedAt
                  )})`}
                />
              ) : null}
              <DetailRow
                label="Report Eligibility"
                value={
                  isEligibleForReportDelivery(sample)
                    ? 'Eligible for Delivery'
                    : 'Verification Required'
                }
              />
              {sample.testResult.correctionReason ? (
                <View style={styles.notesBlock}>
                  <Text style={[styles.detailLabel, { color: colors.dangerDark }]}>
                    Correction Reason
                  </Text>
                  <Text style={[styles.notesText, { color: colors.dangerDark }]}>
                    {sample.testResult.correctionReason}
                  </Text>
                </View>
              ) : null}
              {sample.testResult.remarks ? (
                <View style={styles.notesBlock}>
                  <Text style={styles.detailLabel}>Technician Remarks</Text>
                  <Text style={styles.notesText}>
                    {sample.testResult.remarks}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text style={styles.emptyHistoryText}>
              No diagnostic test results entered for this specimen yet.
            </Text>
          )}

          {authorized ? (
            <AppButton
              title={
                sample.testResult ? 'Update Test Results' : 'Enter Test Results'
              }
              variant="secondary"
              onPress={() =>
                navigation?.navigate('ResultEntry', {
                  sampleId: sample.sampleId,
                  sample,
                })
              }
              style={styles.resultActionButton}
            />
          ) : null}

          {sample.testResult && isAuthorizedReviewer(user) ? (
            <AppButton
              title="Verify / Review Results"
              variant="outline"
              onPress={() =>
                navigation?.navigate('ResultVerification', {
                  sampleId: sample.sampleId,
                  sample,
                })
              }
              style={styles.resultVerifyButton}
            />
          ) : null}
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
          <DetailRow
            label="Laboratory"
            value={
              sample.laboratoryName
                ? `${sample.laboratoryName} (${sample.laboratoryId || 'LAB'})`
                : sample.laboratoryId || '—'
            }
          />
          <DetailRow
            label="Registered By"
            value={sample.createdByStaffName || 'LabLink System'}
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
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionOverline: {
    ...typography.overline,
    color: colors.mutedText,
    marginBottom: spacing.md,
  },
  sectionOverlineNoMargin: {
    ...typography.overline,
    color: colors.mutedText,
  },
  authPill: {
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
  },
  authPillOk: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  authPillDenied: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  authPillText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
  },
  authPillTextOk: {
    color: colors.successDark,
  },
  authPillTextDenied: {
    color: colors.dangerDark,
  },
  feedbackBanner: {
    borderRadius: borderRadius.md,
    borderWidth: borders.thin,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  feedbackSuccess: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  feedbackError: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  feedbackText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    lineHeight: 18,
  },
  feedbackTextSuccess: {
    color: colors.successDark,
  },
  feedbackTextError: {
    color: colors.dangerDark,
  },
  completeBanner: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  completeTitle: {
    ...typography.bodyBold,
    color: colors.successDark,
    marginBottom: 2,
  },
  completeSubtitle: {
    ...typography.bodySmall,
    color: colors.successDark,
  },
  readonlyHint: {
    ...typography.bodySmall,
    color: colors.mutedText,
    marginBottom: spacing.md,
  },
  nextStageLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  nextStageHighlight: {
    fontWeight: fontWeights.bold,
    color: colors.primaryDark,
  },
  noteInput: {
    height: layout.inputHeight - 2,
    backgroundColor: colors.surfaceMuted,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.sm,
    color: colors.text,
    marginBottom: spacing.md,
  },
  chipsHeading: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: spacing.md,
    marginBottom: spacing.xs + 2,
  },
  stageChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stageChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    marginRight: spacing.xs + 2,
    marginBottom: spacing.xs + 2,
  },
  stageChipCompleted: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  stageChipCurrent: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  stageChipAllowed: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  stageChipText: {
    fontSize: fontSizes.xs,
    color: colors.placeholder,
    fontWeight: fontWeights.medium,
  },
  stageChipTextCompleted: {
    color: colors.successDark,
  },
  stageChipTextCurrent: {
    color: colors.primaryDark,
    fontWeight: fontWeights.bold,
  },
  stageChipTextAllowed: {
    color: colors.secondaryDark,
    fontWeight: fontWeights.semibold,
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
    height: 26,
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
  historyItem: {
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: borders.hairline,
    borderBottomColor: colors.divider,
  },
  historyItemLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  historyStage: {
    flex: 1,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    paddingRight: spacing.sm,
  },
  historyTime: {
    ...typography.caption,
    color: colors.mutedText,
  },
  historyStaff: {
    ...typography.caption,
    color: colors.secondaryDark,
    fontWeight: fontWeights.medium,
  },
  historyNote: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyHistoryText: {
    ...typography.bodySmall,
    color: colors.mutedText,
  },
  resultPendingPill: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
  },
  resultVerifiedPill: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  resultReturnedPill: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  resultPendingText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.warningDark,
  },
  resultVerifiedText: {
    color: colors.successDark,
  },
  resultReturnedText: {
    color: colors.dangerDark,
  },
  resultSummaryBox: {
    marginBottom: spacing.sm,
  },
  resultActionButton: {
    marginTop: spacing.md,
  },
  resultVerifyButton: {
    marginTop: spacing.sm,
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
