import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import {
  getVisibleReportsForUser,
  isAuthorizedToPublishReport,
  isPatientRole,
  REPORT_DELIVERY_STATUSES,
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

function extractPatientCode(patientReference = '') {
  const match = String(patientReference).match(/^(PT-\d+)/i);
  return match ? match[1].toUpperCase() : '';
}

function ReportRow({ label, value, monospace = false }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, monospace && styles.detailValueMono]}>
        {value || '—'}
      </Text>
    </View>
  );
}

function ReportCard({ sample, canPublish, onPublishPress, onViewDetails }) {
  const delivery = sample.reportDelivery;
  const isDelivered =
    delivery?.deliveryStatus === REPORT_DELIVERY_STATUSES.DELIVERED;
  const reportStatus =
    sample.testResult?.verificationStatus ||
    RESULT_VERIFICATION_STATUSES.VERIFIED;
  const verificationDate =
    delivery?.verificationDate || sample.testResult?.verifiedAt;
  const deliveryStatus =
    delivery?.deliveryStatus || REPORT_DELIVERY_STATUSES.PENDING;
  const deliveryDate = delivery?.deliveryDate
    ? formatDateTime(delivery.deliveryDate)
    : 'Not yet delivered';

  return (
    <View style={[theme.commonStyles.card, styles.reportCard]}>
      <View
        style={[
          styles.stripe,
          { backgroundColor: isDelivered ? colors.success : colors.primary },
        ]}
      />
      <View style={styles.cardBody}>
        {/* Header: Sample ID + Delivery Status Badge */}
        <View style={styles.cardTopRow}>
          <Text style={styles.sampleId}>{sample.sampleId}</Text>
          <View
            style={[
              styles.deliveryPill,
              isDelivered
                ? styles.deliveryPillDone
                : styles.deliveryPillReady,
            ]}
          >
            <Text
              style={[
                styles.deliveryPillText,
                isDelivered
                  ? styles.deliveryPillTextDone
                  : styles.deliveryPillTextReady,
              ]}
            >
              {deliveryStatus}
            </Text>
          </View>
        </View>

        <ReportRow
          label="Patient Reference"
          value={sample.patientReference}
        />
        <ReportRow
          label="Test Name"
          value={sample.testResult?.testName || sample.testType}
        />
        <ReportRow label="Report Status" value={reportStatus} />
        <ReportRow
          label="Verification Date"
          value={formatDateTime(verificationDate)}
        />
        <ReportRow label="Delivery Status" value={deliveryStatus} />
        <ReportRow label="Delivery Date" value={deliveryDate} />

        {delivery?.patientEmail || delivery?.patientAccountId ? (
          <ReportRow
            label="Delivered To"
            value={delivery.patientEmail || delivery.patientAccountId}
          />
        ) : null}

        <View style={styles.cardActions}>
          {canPublish && !isDelivered ? (
            <AppButton
              title="Publish to Patient"
              size="sm"
              onPress={() => onPublishPress(sample)}
              style={styles.publishBtn}
            />
          ) : null}

          <AppButton
            title="View Report Details"
            size="sm"
            variant="outline"
            onPress={() => onViewDetails(sample)}
          />
        </View>
      </View>
    </View>
  );
}

export default function ReportsScreen({ navigation }) {
  const { user } = useAuth();
  const { samples, allSamples, publishReport } = useSamples();

  const [selectedSample, setSelectedSample] = useState(null);
  const [patientAccountId, setPatientAccountId] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [publishError, setPublishError] = useState('');

  const isPatient = isPatientRole(user);
  const canPublish = isAuthorizedToPublishReport(user);

  const visibleReports = useMemo(
    () => getVisibleReportsForUser(isPatient ? allSamples : samples, user),
    [isPatient, allSamples, samples, user]
  );

  const readyCount = visibleReports.filter(
    (s) =>
      s.reportDelivery?.deliveryStatus !== REPORT_DELIVERY_STATUSES.DELIVERED
  ).length;
  const deliveredCount = visibleReports.filter(
    (s) =>
      s.reportDelivery?.deliveryStatus === REPORT_DELIVERY_STATUSES.DELIVERED
  ).length;

  const openPublishModal = (sample) => {
    setSelectedSample(sample);
    setPatientAccountId(extractPatientCode(sample.patientReference));
    setPatientEmail('');
    setPublishError('');
  };

  const closePublishModal = () => {
    setSelectedSample(null);
    setPatientAccountId('');
    setPatientEmail('');
    setPublishError('');
  };

  const handleConfirmPublish = () => {
    if (!selectedSample) {
      return;
    }

    const response = publishReport(
      selectedSample.sampleId,
      {
        patientAccountId: patientAccountId.trim(),
        patientEmail: patientEmail.trim(),
      },
      user
    );

    if (!response.success) {
      setPublishError(response.error || 'Unable to publish report.');
      return;
    }

    const deliveredTo =
      response.reportDelivery.patientEmail ||
      response.reportDelivery.patientAccountId;

    closePublishModal();

    Alert.alert(
      'Report Published',
      `Verified report for ${selectedSample.sampleId} has been delivered to ${deliveredTo}.`
    );
  };

  const handleViewDetails = (sample) => {
    navigation?.navigate('SampleDetails', {
      sampleId: sample.sampleId,
      sample,
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />

      <FlatList
        data={visibleReports}
        keyExtractor={(item) => item.sampleId}
        contentContainerStyle={[
          styles.listContent,
          visibleReports.length === 0 && styles.listContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.summaryBanner}>
            <Text style={styles.summaryTitle}>
              {isPatient ? 'My Verified Reports' : 'Verified Reports & Delivery'}
            </Text>
            <Text style={styles.summarySubtitle}>
              {isPatient
                ? `${deliveredCount} verified ${
                    deliveredCount === 1 ? 'report' : 'reports'
                  } available for your account.`
                : `${readyCount} ready for delivery · ${deliveredCount} delivered. Pending or rejected results are strictly excluded.`}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ReportCard
            sample={item}
            canPublish={canPublish}
            onPublishPress={openPublishModal}
            onViewDetails={handleViewDetails}
          />
        )}
        ListEmptyComponent={
          <View style={[theme.commonStyles.card, styles.emptyCard]}>
            <Text style={styles.emptyTitle}>
              {isPatient ? 'No Reports Available' : 'No Verified Reports Ready'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {isPatient
                ? 'Only verified reports published to your account will appear here.'
                : 'Approve entered test results in Result Verification before publishing them for patient delivery.'}
            </Text>
          </View>
        }
      />

      {/* Publish Verified Report Modal */}
      <Modal
        visible={Boolean(selectedSample)}
        transparent
        animationType="fade"
        onRequestClose={closePublishModal}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalOverline}>PUBLISH VERIFIED REPORT</Text>
            <Text style={styles.modalTitle}>
              {selectedSample?.sampleId}
            </Text>
            <Text style={styles.modalSubtitle}>
              {selectedSample?.patientReference}
            </Text>

            {publishError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Text style={styles.errorBannerText}>{publishError}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Patient Account ID"
              value={patientAccountId}
              onChangeText={(value) => {
                setPatientAccountId(value);
                if (publishError) {
                  setPublishError('');
                }
              }}
              placeholder="e.g. PT-4021 or patient user ID"
              autoCapitalize="characters"
            />

            <AppTextInput
              label="Patient Email Address"
              value={patientEmail}
              onChangeText={(value) => {
                setPatientEmail(value);
                if (publishError) {
                  setPublishError('');
                }
              }}
              placeholder="patient@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <AppButton
              title="Confirm & Publish Report"
              onPress={handleConfirmPublish}
              style={styles.modalPrimaryBtn}
            />
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={closePublishModal}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Cancel publishing report"
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  summaryTitle: {
    ...typography.h3,
    color: colors.successDark,
    marginBottom: 2,
  },
  summarySubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  reportCard: {
    flexDirection: 'row',
    padding: 0,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  stripe: {
    width: 5,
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
  sampleId: {
    ...typography.sampleId,
  },
  deliveryPill: {
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  deliveryPillReady: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  deliveryPillDone: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
  },
  deliveryPillText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
  },
  deliveryPillTextReady: {
    color: colors.primaryDark,
  },
  deliveryPillTextDone: {
    color: colors.successDark,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs + 2,
    borderBottomWidth: borders.hairline,
    borderBottomColor: colors.divider,
  },
  detailLabel: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    flex: 0.42,
    paddingRight: spacing.sm,
  },
  detailValue: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    flex: 0.58,
    textAlign: 'right',
  },
  detailValueMono: {
    ...typography.sampleId,
    fontSize: fontSizes.xs,
    textAlign: 'right',
  },
  cardActions: {
    marginTop: spacing.md,
  },
  publishBtn: {
    marginBottom: spacing.sm,
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    ...shadows.lg,
  },
  modalOverline: {
    ...typography.overline,
    color: colors.secondaryDark,
    marginBottom: spacing.xs,
  },
  modalTitle: {
    ...typography.h2,
    marginBottom: 2,
  },
  modalSubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    marginBottom: spacing.base,
  },
  errorBanner: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.dangerDark,
  },
  modalPrimaryBtn: {
    marginTop: spacing.xs,
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  modalCancelBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  modalCancelText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.mutedText,
  },
});
