import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import {
  canPatientAccessReport,
  getVisibleReportsForUser,
  isAuthorizedToPublishReport,
  isEligibleForReportDelivery,
  isPatientRole,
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

function buildReportDocumentText(sample) {
  const result = sample.testResult || {};
  const delivery = sample.reportDelivery || {};

  return [
    'LABLINK DIAGNOSTIC REPORT',
    '================================',
    `Sample Reference: ${sample.sampleId}`,
    `Barcode Number:   ${sample.barcodeNumber || '—'}`,
    `Patient Ref:      ${sample.patientReference}`,
    `Laboratory:       ${sample.laboratoryName || 'LabLink Central Diagnostics'} (${sample.laboratoryId || 'LAB'})`,
    `Report Date:      ${formatDateTime(delivery.deliveryDate || result.verifiedAt)}`,
    '--------------------------------',
    `Test Name:        ${result.testName || sample.testType}`,
    `Result Value:     ${result.resultValue || '—'} ${result.measurementUnit || ''}`,
    `Reference Range:  ${result.referenceRange || '—'}`,
    `Status:           ${result.verificationStatus || 'Verified'}`,
    result.remarks ? `Remarks:          ${result.remarks}` : null,
    '--------------------------------',
    `Verified By:      ${result.reviewerName || 'Authorised Reviewer'} (${result.reviewerRole || 'Reviewer'})`,
    `Verification At:  ${formatDateTime(result.verifiedAt)}`,
    `Delivered At:     ${formatDateTime(delivery.deliveryDate)}`,
    '================================',
    'This report is digitally verified by LabLink.',
  ]
    .filter(Boolean)
    .join('\n');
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

function FullReportDocument({ sample, onBack, showBack }) {
  const [shareError, setShareError] = useState('');
  const result = sample.testResult || {};
  const delivery = sample.reportDelivery || {};
  const reportDate = delivery.deliveryDate || result.verifiedAt;

  const handleShareReport = async () => {
    setShareError('');
    try {
      await Share.share({
        title: `LabLink Report — ${sample.sampleId}`,
        message: buildReportDocumentText(sample),
      });
    } catch {
      setShareError('Unable to share the report document on this device.');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.detailScrollContent}
      showsVerticalScrollIndicator={false}
    >
      {showBack ? (
        <TouchableOpacity
          style={styles.backToListBtn}
          onPress={onBack}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Back to reports list"
        >
          <Text style={styles.backToListText}>‹ All My Reports</Text>
        </TouchableOpacity>
      ) : null}

      {/* Official Report Letterhead Card */}
      <View style={[theme.commonStyles.card, styles.docHeaderCard]}>
        <View style={styles.docTopRow}>
          <View>
            <Text style={styles.docBrand}>
              Lab<Text style={styles.docBrandAccent}>Link</Text>
            </Text>
            <Text style={styles.docSubtitle}>
              Official Diagnostic Laboratory Report
            </Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedBadgeText}>✓ VERIFIED</Text>
          </View>
        </View>

        <View style={styles.docDivider} />

        <Text style={styles.sectionOverline}>SAMPLE REFERENCE NUMBER</Text>
        <Text style={styles.refNumber}>{sample.sampleId}</Text>
        <Text style={styles.barcodeCaption}>
          Barcode: {sample.barcodeNumber || '—'}
        </Text>
      </View>

      {/* Test Information & Report Date */}
      <View style={[theme.commonStyles.card, styles.sectionCard]}>
        <Text style={styles.sectionOverline}>TEST INFORMATION</Text>
        <InfoRow
          label="Test Name"
          value={result.testName || sample.testType}
        />
        <InfoRow label="Patient Reference" value={sample.patientReference} />
        <InfoRow label="Priority" value={sample.priority} />
        <InfoRow
          label="Collection Date"
          value={formatDateTime(sample.collectionDate)}
        />
        <InfoRow
          label="Report Date"
          value={formatDateTime(reportDate)}
        />
      </View>

      {/* Laboratory Details */}
      <View style={[theme.commonStyles.card, styles.sectionCard]}>
        <Text style={styles.sectionOverline}>LABORATORY DETAILS</Text>
        <InfoRow
          label="Laboratory Name"
          value={sample.laboratoryName || 'LabLink Central Diagnostics'}
        />
        <InfoRow
          label="Laboratory ID"
          value={sample.laboratoryId || 'LAB-CENTRAL-01'}
          monospace
        />
        <InfoRow
          label="Verified By"
          value={
            result.reviewerName
              ? `${result.reviewerName} (${result.reviewerRole})`
              : 'Authorised Reviewer'
          }
        />
        <InfoRow
          label="Verification Date"
          value={formatDateTime(result.verifiedAt)}
        />
        <InfoRow
          label="Delivery Date"
          value={formatDateTime(delivery.deliveryDate)}
        />
      </View>

      {/* Verified Test Results */}
      <View style={[theme.commonStyles.card, styles.sectionCard]}>
        <Text style={styles.sectionOverline}>VERIFIED TEST RESULTS</Text>

        <View style={styles.resultHighlightBox}>
          <Text style={styles.resultHighlightLabel}>
            {result.testName || sample.testType}
          </Text>
          <Text style={styles.resultHighlightValue}>
            {result.resultValue || '—'}{' '}
            <Text style={styles.resultHighlightUnit}>
              {result.measurementUnit || ''}
            </Text>
          </Text>
          <Text style={styles.resultHighlightRange}>
            Reference Range: {result.referenceRange || '—'}
          </Text>
        </View>

        <InfoRow
          label="Verification Status"
          value={
            result.verificationStatus || RESULT_VERIFICATION_STATUSES.VERIFIED
          }
        />
        {result.remarks ? (
          <View style={styles.remarksBlock}>
            <Text style={styles.infoLabel}>Laboratory Remarks</Text>
            <Text style={styles.remarksText}>{result.remarks}</Text>
          </View>
        ) : null}
      </View>

      {/* Report Document Preview & Share */}
      <View style={[theme.commonStyles.card, styles.sectionCard]}>
        <Text style={styles.sectionOverline}>REPORT DOCUMENT</Text>
        <View style={styles.documentPreviewBox}>
          <Text style={styles.documentPreviewTitle}>
            LabLink_Report_{sample.sampleId}.txt
          </Text>
          <Text style={styles.documentPreviewText}>
            {buildReportDocumentText(sample)}
          </Text>
        </View>

        {shareError ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{shareError}</Text>
          </View>
        ) : null}

        <AppButton
          title="Download / Share Report"
          onPress={handleShareReport}
          style={styles.shareButton}
        />
      </View>
    </ScrollView>
  );
}

export default function PatientReportsScreen({ route }) {
  const { user, logout } = useAuth();
  const { allSamples, isLoadingSamples, refreshSamples } = useSamples();

  const routeSampleId = route?.params?.sampleId || null;

  const [selectedSampleId, setSelectedSampleId] = useState(routeSampleId);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const isPatient = isPatientRole(user);
  const isStaff = isAuthorizedToPublishReport(user);

  const visibleReports = useMemo(
    () => getVisibleReportsForUser(allSamples, user),
    [allSamples, user]
  );

  // Strict authorization check when requesting a specific report ID.
  const requestedSample = useMemo(() => {
    const targetId = selectedSampleId || routeSampleId;
    if (!targetId) {
      return null;
    }
    return allSamples.find((s) => s.sampleId === targetId) || null;
  }, [allSamples, selectedSampleId, routeSampleId]);

  const isAccessAuthorized = useMemo(() => {
    if (!user) {
      return false;
    }
    if (!selectedSampleId && !routeSampleId) {
      return isPatient || isStaff;
    }
    if (!requestedSample) {
      return false;
    }
    if (isPatient) {
      return canPatientAccessReport(requestedSample, user);
    }
    if (isStaff) {
      return isEligibleForReportDelivery(requestedSample);
    }
    return false;
  }, [
    user,
    selectedSampleId,
    routeSampleId,
    requestedSample,
    isPatient,
    isStaff,
  ]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setLoadError('');
    try {
      await refreshSamples();
    } catch {
      setLoadError('Unable to refresh your reports. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleConfirmLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out of LabLink?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ],
      { cancelable: true }
    );
  };

  if (isLoadingSamples) {
    return (
      <View style={styles.centeredScreen}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your verified reports...</Text>
      </View>
    );
  }

  // Block unauthorised users cleanly without leaking any patient data.
  if (!user || (!isPatient && !isStaff)) {
    return (
      <View style={styles.centeredScreen}>
        <View style={[theme.commonStyles.card, styles.stateCard]}>
          <View style={styles.dangerIcon}>
            <Text style={styles.dangerIconText}>!</Text>
          </View>
          <Text style={styles.stateTitle}>Access Restricted</Text>
          <Text style={styles.stateSubtitle}>
            You do not have permission to view diagnostic patient reports.
          </Text>
          <AppButton
            title="Logout"
            variant="outline"
            onPress={handleConfirmLogout}
            style={styles.stateButton}
          />
        </View>
      </View>
    );
  }

  // Specific report requested (either via navigation or user tap).
  if (selectedSampleId || routeSampleId) {
    if (!isAccessAuthorized || !requestedSample) {
      return (
        <View style={styles.centeredScreen}>
          <View style={[theme.commonStyles.card, styles.stateCard]}>
            <View style={styles.dangerIcon}>
              <Text style={styles.dangerIconText}>!</Text>
            </View>
            <Text style={styles.stateTitle}>Report Access Denied</Text>
            <Text style={styles.stateSubtitle}>
              This report is either unavailable, not yet verified, or belongs to
              another patient account.
            </Text>
            {selectedSampleId ? (
              <AppButton
                title="Back to My Reports"
                onPress={() => setSelectedSampleId(null)}
                style={styles.stateButton}
              />
            ) : null}
          </View>
        </View>
      );
    }

    return (
      <View style={styles.screen}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
        <FullReportDocument
          sample={requestedSample}
          showBack={!routeSampleId}
          onBack={() => setSelectedSampleId(null)}
        />
      </View>
    );
  }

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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={[theme.commonStyles.card, styles.welcomeCard]}>
              <View style={styles.welcomeTopRow}>
                <View style={styles.welcomeTextBlock}>
                  <Text style={styles.overline}>
                    {isPatient ? 'PATIENT PORTAL' : 'VERIFIED REPORTS'}
                  </Text>
                  <Text style={styles.welcomeTitle}>
                    Hello, {user.name || user.email}
                  </Text>
                  <Text style={styles.welcomeSubtitle}>
                    Securely view and share your verified diagnostic reports.
                  </Text>
                </View>

                {isPatient ? (
                  <TouchableOpacity
                    style={styles.logoutPill}
                    onPress={handleConfirmLogout}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Logout"
                  >
                    <Text style={styles.logoutPillText}>Logout</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            {loadError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Text style={styles.errorText}>{loadError}</Text>
                <TouchableOpacity onPress={handleRefresh}>
                  <Text style={styles.retryLink}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          const result = item.testResult || {};
          const delivery = item.reportDelivery || {};
          const reportDate = delivery.deliveryDate || result.verifiedAt;

          return (
            <TouchableOpacity
              style={[theme.commonStyles.card, styles.reportListCard]}
              onPress={() => setSelectedSampleId(item.sampleId)}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel={`View report ${item.sampleId}, ${result.testName || item.testType}`}
            >
              <View style={styles.listCardTopRow}>
                <Text style={styles.sampleId}>{item.sampleId}</Text>
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedBadgeText}>✓ VERIFIED</Text>
                </View>
              </View>

              <Text style={styles.listTestTitle}>
                {result.testName || item.testType}
              </Text>
              <Text style={styles.listLabText}>
                {item.laboratoryName || 'LabLink Central Diagnostics'}
              </Text>

              <View style={styles.listDivider} />

              <View style={styles.listMetaRow}>
                <Text style={styles.listMetaDate}>
                  Report Date: {formatDateTime(reportDate)}
                </Text>
                <Text style={styles.openLink}>View Report ›</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={[theme.commonStyles.card, styles.stateCard]}>
            <View style={styles.emptyIconCircle}>
              <Text style={styles.emptyIconText}>R</Text>
            </View>
            <Text style={styles.stateTitle}>No Verified Reports Yet</Text>
            <Text style={styles.stateSubtitle}>
              Your diagnostic reports will appear here securely once verified
              and published by your laboratory. Pull down to check for updates.
            </Text>
            <AppButton
              title="Refresh Reports"
              variant="outline"
              onPress={handleRefresh}
              style={styles.stateButton}
            />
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
  centeredScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    ...typography.bodySmall,
    color: colors.mutedText,
    marginTop: spacing.md,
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
  detailScrollContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  backToListBtn: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
    marginBottom: spacing.md,
  },
  backToListText: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  welcomeCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.base,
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
  overline: {
    ...typography.overline,
    color: colors.secondaryDark,
    marginBottom: spacing.xs,
  },
  welcomeTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  welcomeSubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    lineHeight: 20,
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
  reportListCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
    ...shadows.xs,
  },
  listCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sampleId: {
    ...typography.sampleId,
  },
  verifiedBadge: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
  },
  verifiedBadgeText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.successDark,
    letterSpacing: 0.4,
  },
  listTestTitle: {
    ...typography.title,
    marginBottom: 2,
  },
  listLabText: {
    ...typography.caption,
    color: colors.mutedText,
  },
  listDivider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  listMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listMetaDate: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    paddingRight: spacing.sm,
  },
  openLink: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  docHeaderCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderTopWidth: 4,
    borderTopColor: colors.primary,
    ...shadows.md,
  },
  docTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  docBrand: {
    fontSize: 24,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  docBrandAccent: {
    color: colors.primary,
  },
  docSubtitle: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: 2,
  },
  docDivider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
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
    marginBottom: spacing.sm,
  },
  refNumber: {
    ...typography.sampleId,
    fontSize: fontSizes.xl,
    color: colors.primaryDark,
  },
  barcodeCaption: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: 2,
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
  resultHighlightBox: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  resultHighlightLabel: {
    ...typography.caption,
    color: colors.successDark,
    fontWeight: fontWeights.semibold,
    marginBottom: 4,
  },
  resultHighlightValue: {
    fontSize: fontSizes.xxxl,
    fontWeight: fontWeights.extrabold,
    color: colors.successDark,
  },
  resultHighlightUnit: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
  },
  resultHighlightRange: {
    ...typography.caption,
    color: colors.textSecondary,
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
  documentPreviewBox: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.base,
  },
  documentPreviewTitle: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  documentPreviewText: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  shareButton: {
    marginTop: spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.dangerDark,
  },
  retryLink: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.dangerDark,
    marginLeft: spacing.md,
  },
  stateCard: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: spacing.lg,
    borderRadius: borderRadius.xl,
  },
  dangerIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  dangerIconText: {
    fontSize: 26,
    fontWeight: fontWeights.extrabold,
    color: colors.white,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: borders.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyIconText: {
    fontSize: 22,
    fontWeight: fontWeights.extrabold,
    color: colors.primary,
  },
  stateTitle: {
    ...typography.h3,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  stateSubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.base,
  },
  stateButton: {
    marginTop: spacing.xs,
  },
});
