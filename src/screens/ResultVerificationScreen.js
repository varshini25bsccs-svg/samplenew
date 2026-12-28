import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import {
  isAuthorizedReviewer,
  isEligibleForReportDelivery,
  RESULT_VERIFICATION_STATUSES,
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

function getVerificationBadgeTheme(status) {
  if (status === RESULT_VERIFICATION_STATUSES.VERIFIED) {
    return {
      color: colors.successDark,
      background: colors.successSoft,
      border: colors.successBorder,
    };
  }
  if (status === RESULT_VERIFICATION_STATUSES.RETURNED) {
    return {
      color: colors.dangerDark,
      background: colors.dangerSoft,
      border: colors.dangerBorder,
    };
  }
  return {
    color: colors.warningDark,
    background: colors.warningSoft,
    border: colors.warningBorder,
  };
}

function InfoRow({ label, value, monospace = false }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, monospace && styles.infoValueMono]}>
        {value || '—'}
      </Text>
    </View>
  );
}

export default function ResultVerificationScreen({ navigation, route }) {
  const { user } = useAuth();
  const { getSampleById, verifyTestResult } = useSamples();

  const [showReturnReason, setShowReturnReason] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [reasonFocused, setReasonFocused] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const routeSample = route?.params?.sample;
  const sampleId = route?.params?.sampleId || routeSample?.sampleId;
  const sample = (sampleId ? getSampleById(sampleId) : null) || routeSample;

  if (!sample) {
    return (
      <View style={styles.emptyScreen}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Sample Not Found</Text>
          <Text style={styles.emptySubtitle}>
            The specimen record could not be loaded for verification.
          </Text>
        </View>
      </View>
    );
  }

  const result = sample.testResult;
  const authorized = isAuthorizedReviewer(user);
  const eligible = isEligibleForReportDelivery(sample);
  const verificationStatus =
    result?.verificationStatus || RESULT_VERIFICATION_STATUSES.PENDING;
  const badgeTheme = getVerificationBadgeTheme(verificationStatus);

  const handleApprove = () => {
    Keyboard.dismiss();
    setFeedback(null);

    const response = verifyTestResult(
      sample.sampleId,
      { action: 'approve' },
      user
    );

    if (!response.success) {
      setFeedback({ type: 'error', message: response.error });
      return;
    }

    setShowReturnReason(false);
    setReturnReason('');
    setFeedback({
      type: 'success',
      message: `Result approved by ${response.testResult.reviewerName}. Eligible for patient report delivery.`,
    });

    Alert.alert(
      'Result Approved',
      `${sample.sampleId} has been marked as Verified and is now eligible for patient report delivery.`,
      [
        {
          text: 'OK',
          onPress: () => {
            if (navigation?.canGoBack()) {
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleReturnPress = () => {
    if (!showReturnReason) {
      setShowReturnReason(true);
      setFeedback(null);
      return;
    }

    if (!returnReason.trim()) {
      setFeedback({
        type: 'error',
        message: 'A reason is required when returning a result for correction.',
      });
      return;
    }

    Keyboard.dismiss();
    const response = verifyTestResult(
      sample.sampleId,
      { action: 'return', reason: returnReason.trim() },
      user
    );

    if (!response.success) {
      setFeedback({ type: 'error', message: response.error });
      return;
    }

    setFeedback({
      type: 'error',
      message: `Result returned for correction by ${response.testResult.reviewerName}.`,
    });

    Alert.alert(
      'Returned for Correction',
      `${sample.sampleId} has been returned to the technician with your correction reason.`,
      [
        {
          text: 'OK',
          onPress: () => {
            if (navigation?.canGoBack()) {
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Eligibility Banner */}
            <View
              style={[
                styles.eligibilityBanner,
                eligible ? styles.eligibilityOk : styles.eligibilityBlocked,
              ]}
            >
              <Text
                style={[
                  styles.eligibilityTitle,
                  eligible
                    ? styles.eligibilityTitleOk
                    : styles.eligibilityTitleBlocked,
                ]}
              >
                {eligible
                  ? 'Eligible for Patient Report Delivery'
                  : 'Not Eligible for Patient Report Delivery'}
              </Text>
              <Text
                style={[
                  styles.eligibilitySubtitle,
                  eligible
                    ? styles.eligibilityTitleOk
                    : styles.eligibilityTitleBlocked,
                ]}
              >
                {eligible
                  ? 'This result has been verified by an authorised reviewer.'
                  : 'Only verified results can be released as patient reports.'}
              </Text>
            </View>

            {/* Sample Details Card */}
            <View style={[theme.commonStyles.card, styles.card]}>
              <Text style={styles.sectionOverline}>SAMPLE DETAILS</Text>
              <InfoRow label="Sample ID" value={sample.sampleId} monospace />
              <InfoRow
                label="Barcode Number"
                value={sample.barcodeNumber}
                monospace
              />
              <InfoRow
                label="Patient Reference"
                value={sample.patientReference}
              />
              <InfoRow label="Test Type" value={sample.testType} />
              <InfoRow label="Current Stage" value={sample.currentStage} />
              <InfoRow label="Priority" value={sample.priority} />
              <InfoRow
                label="Laboratory"
                value={sample.laboratoryName || sample.laboratoryId}
              />
            </View>

            {/* Entered Test Results Card */}
            <View style={[theme.commonStyles.card, styles.card]}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.sectionOverlineNoMargin}>
                  ENTERED TEST RESULTS
                </Text>
                {result ? (
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: badgeTheme.background,
                        borderColor: badgeTheme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: badgeTheme.color },
                      ]}
                    >
                      {verificationStatus}
                    </Text>
                  </View>
                ) : null}
              </View>

              {!result ? (
                <Text style={styles.emptyResultText}>
                  No test results have been entered yet. Ask a technician to
                  enter results before verification.
                </Text>
              ) : (
                <View>
                  <InfoRow label="Test Name" value={result.testName} />
                  <View style={styles.highlightValueBox}>
                    <Text style={styles.highlightLabel}>RESULT VALUE</Text>
                    <Text style={styles.highlightValue}>
                      {result.resultValue}{' '}
                      <Text style={styles.highlightUnit}>
                        {result.measurementUnit}
                      </Text>
                    </Text>
                    <Text style={styles.highlightRange}>
                      Reference Range: {result.referenceRange}
                    </Text>
                  </View>
                  <InfoRow
                    label="Technician"
                    value={`${result.operatorName} (${result.operatorRole})`}
                  />
                  <InfoRow
                    label="Entered At"
                    value={formatDateTime(result.enteredAt)}
                  />
                  {result.remarks ? (
                    <View style={styles.remarksBlock}>
                      <Text style={styles.infoLabel}>Technician Remarks</Text>
                      <Text style={styles.remarksText}>{result.remarks}</Text>
                    </View>
                  ) : null}

                  {/* Existing reviewer audit details if already reviewed */}
                  {result.reviewerName ? (
                    <View style={styles.auditBox}>
                      <Text style={styles.sectionOverline}>
                        REVIEWER RECORD
                      </Text>
                      <InfoRow
                        label="Reviewer"
                        value={`${result.reviewerName} (${result.reviewerRole})`}
                      />
                      <InfoRow
                        label="Reviewed At"
                        value={formatDateTime(result.verifiedAt)}
                      />
                      <InfoRow
                        label="Verification Status"
                        value={result.verificationStatus}
                      />
                      {result.correctionReason ? (
                        <View style={styles.reasonDisplay}>
                          <Text style={styles.reasonDisplayLabel}>
                            Correction Reason
                          </Text>
                          <Text style={styles.reasonDisplayText}>
                            {result.correctionReason}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              )}
            </View>

            {/* Reviewer Action Card */}
            {result ? (
              <View style={[theme.commonStyles.card, styles.card]}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.sectionOverlineNoMargin}>
                    REVIEWER DECISION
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
                      {authorized ? 'Authorised Reviewer' : 'Read-Only'}
                    </Text>
                  </View>
                </View>

                {!authorized ? (
                  <Text style={styles.readonlyText}>
                    Signed in as {user?.role || 'Guest'}. Only authorised
                    laboratory reviewers can approve or return results.
                  </Text>
                ) : null}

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

                {showReturnReason ? (
                  <View style={styles.returnReasonBox}>
                    <Text style={styles.returnReasonLabel}>
                      Reason for Returning Result *
                    </Text>
                    <TextInput
                      style={[
                        styles.reasonInput,
                        reasonFocused && styles.reasonInputFocused,
                      ]}
                      value={returnReason}
                      onChangeText={(text) => {
                        setReturnReason(text);
                        if (feedback?.type === 'error') {
                          setFeedback(null);
                        }
                      }}
                      onFocus={() => setReasonFocused(true)}
                      onBlur={() => setReasonFocused(false)}
                      placeholder="Describe the discrepancy or required re-test..."
                      placeholderTextColor={colors.placeholder}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                      editable={authorized}
                      accessibilityLabel="Reason for returning result for correction"
                    />
                  </View>
                ) : null}

                <AppButton
                  title="Approve Result"
                  onPress={handleApprove}
                  disabled={!authorized}
                  style={styles.approveButton}
                />

                <AppButton
                  title={
                    showReturnReason
                      ? 'Confirm Return for Correction'
                      : 'Return for Correction'
                  }
                  variant={showReturnReason ? 'danger' : 'outline'}
                  onPress={handleReturnPress}
                  disabled={!authorized}
                  style={
                    !showReturnReason ? styles.returnOutlineButton : undefined
                  }
                  textStyle={
                    !showReturnReason ? styles.returnOutlineText : undefined
                  }
                />
              </View>
            ) : null}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  eligibilityBanner: {
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  eligibilityOk: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  eligibilityBlocked: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  eligibilityTitle: {
    ...typography.bodyBold,
    marginBottom: 2,
  },
  eligibilitySubtitle: {
    ...typography.bodySmall,
  },
  eligibilityTitleOk: {
    color: colors.successDark,
  },
  eligibilityTitleBlocked: {
    color: colors.warningDark,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.base,
    ...shadows.xs,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  sectionOverline: {
    ...typography.overline,
    color: colors.mutedText,
    marginBottom: spacing.sm,
  },
  sectionOverlineNoMargin: {
    ...typography.overline,
    color: colors.mutedText,
  },
  statusBadge: {
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
    borderBottomWidth: borders.hairline,
    borderBottomColor: colors.divider,
  },
  infoLabel: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    flex: 0.44,
    paddingRight: spacing.sm,
  },
  infoValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    flex: 0.56,
    textAlign: 'right',
  },
  infoValueMono: {
    ...typography.sampleId,
    fontSize: fontSizes.sm,
    textAlign: 'right',
  },
  highlightValueBox: {
    backgroundColor: colors.surfaceTint,
    borderColor: colors.primaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginVertical: spacing.md,
    alignItems: 'center',
  },
  highlightLabel: {
    ...typography.overline,
    color: colors.primaryDark,
    marginBottom: 4,
  },
  highlightValue: {
    fontSize: fontSizes.xxxl,
    fontWeight: fontWeights.extrabold,
    color: colors.primaryDark,
  },
  highlightUnit: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    color: colors.secondaryDark,
  },
  highlightRange: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: 4,
  },
  remarksBlock: {
    paddingTop: spacing.md,
  },
  remarksText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  auditBox: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.base,
  },
  reasonDisplay: {
    marginTop: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
  },
  reasonDisplayLabel: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.dangerDark,
    marginBottom: 2,
  },
  reasonDisplayText: {
    fontSize: fontSizes.sm,
    color: colors.dangerDark,
  },
  emptyResultText: {
    ...typography.bodySmall,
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
  readonlyText: {
    ...typography.bodySmall,
    color: colors.mutedText,
    marginBottom: spacing.md,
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
  },
  feedbackTextSuccess: {
    color: colors.successDark,
  },
  feedbackTextError: {
    color: colors.dangerDark,
  },
  returnReasonBox: {
    marginBottom: spacing.base,
  },
  returnReasonLabel: {
    ...typography.label,
    color: colors.dangerDark,
    marginBottom: spacing.xs + 2,
  },
  reasonInput: {
    minHeight: 84,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.dangerBorder,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSizes.base,
    color: colors.text,
  },
  reasonInputFocused: {
    borderColor: colors.danger,
    borderWidth: borders.medium,
  },
  approveButton: {
    backgroundColor: colors.success,
    borderColor: colors.success,
    marginBottom: spacing.md,
  },
  returnOutlineButton: {
    borderColor: colors.danger,
  },
  returnOutlineText: {
    color: colors.danger,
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
