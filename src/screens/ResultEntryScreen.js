import React, { useMemo, useRef, useState } from 'react';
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
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { getStatusStyle } from '../components/SampleCard';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { isAuthorizedToUpdateStage } from '../models/sample';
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

const COMMON_UNITS = [
  'g/dL',
  'mg/dL',
  'mmol/L',
  'U/L',
  'µIU/mL',
  'ng/mL',
  'cells/µL',
  '%',
];

export default function ResultEntryScreen({ navigation, route }) {
  const { user } = useAuth();
  const { getSampleById, saveTestResult } = useSamples();

  const routeSample = route?.params?.sample;
  const sampleId = route?.params?.sampleId || routeSample?.sampleId;
  const sample = (sampleId ? getSampleById(sampleId) : null) || routeSample;

  const existingResult = sample?.testResult;

  const [testName, setTestName] = useState(
    existingResult?.testName || sample?.testType || ''
  );
  const [resultValue, setResultValue] = useState(
    existingResult?.resultValue || ''
  );
  const [measurementUnit, setMeasurementUnit] = useState(
    existingResult?.measurementUnit || ''
  );
  const [referenceRange, setReferenceRange] = useState(
    existingResult?.referenceRange || ''
  );
  const [remarks, setRemarks] = useState(existingResult?.remarks || '');
  const [touched, setTouched] = useState({});
  const [remarksFocused, setRemarksFocused] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const resultValueRef = useRef(null);
  const unitRef = useRef(null);
  const rangeRef = useRef(null);
  const remarksRef = useRef(null);

  const authorized = isAuthorizedToUpdateStage(user);

  const errors = useMemo(() => {
    const next = {};

    if (!testName.trim()) {
      next.testName = 'Test name is required.';
    }
    if (!resultValue.trim()) {
      next.resultValue = 'Result value is required.';
    }
    if (!measurementUnit.trim()) {
      next.measurementUnit = 'Measurement unit is required.';
    }
    if (!referenceRange.trim()) {
      next.referenceRange = 'Reference range is required.';
    }

    return next;
  }, [testName, resultValue, measurementUnit, referenceRange]);

  const isValid = Object.keys(errors).length === 0;

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  if (!sample) {
    return (
      <View style={styles.emptyScreen}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Sample Not Found</Text>
          <Text style={styles.emptySubtitle}>
            Unable to load specimen details for test result entry.
          </Text>
        </View>
      </View>
    );
  }

  const statusTheme = getStatusStyle(sample.sampleStatus);
  const operatorName = user?.name || user?.email || 'Lab Technician';
  const operatorRole = user?.role || 'Laboratory Staff';
  const operatorEmail = user?.email || '—';
  const laboratoryLabel = user?.laboratoryName || sample.laboratoryName || '—';

  const handleSave = () => {
    setTouched({
      testName: true,
      resultValue: true,
      measurementUnit: true,
      referenceRange: true,
    });
    setSubmitError('');

    if (!authorized) {
      setSubmitError(
        'Only authorised laboratory technicians can enter test results.'
      );
      return;
    }

    if (!isValid) {
      return;
    }

    Keyboard.dismiss();

    const response = saveTestResult(
      sample.sampleId,
      {
        testName: testName.trim(),
        resultValue: resultValue.trim(),
        measurementUnit: measurementUnit.trim(),
        referenceRange: referenceRange.trim(),
        remarks: remarks.trim(),
      },
      user
    );

    if (!response.success) {
      setSubmitError(response.error || 'Unable to save test results.');
      return;
    }

    Alert.alert(
      'Results Saved',
      `Test results for ${sample.sampleId} have been saved with "Pending Verification" status.`,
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

  const handleCancel = () => {
    Keyboard.dismiss();
    if (navigation?.canGoBack()) {
      navigation.goBack();
    }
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
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.container}>
              {/* Sample Header Summary */}
              <View style={[theme.commonStyles.card, styles.sampleBanner]}>
                <View style={styles.sampleTopRow}>
                  <Text style={styles.sampleId}>{sample.sampleId}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: statusTheme.background,
                        borderColor: statusTheme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.statusText, { color: statusTheme.color }]}
                    >
                      {statusTheme.label}
                    </Text>
                  </View>
                </View>
                <Text style={styles.samplePatient}>
                  {sample.patientReference}
                </Text>
                <Text style={styles.sampleStage}>
                  Stage: {sample.currentStage}
                </Text>
              </View>

              {/* Authorization Warning if Read-Only Role */}
              {!authorized ? (
                <View style={styles.errorBanner} accessibilityRole="alert">
                  <Text style={styles.errorBannerText}>
                    Signed in as {operatorRole}. Only authorised laboratory
                    technicians can enter or update test results.
                  </Text>
                </View>
              ) : null}

              {/* Result Entry Form Card */}
              <View style={[theme.commonStyles.card, styles.formCard]}>
                <View style={styles.formHeaderRow}>
                  <Text style={styles.sectionOverline}>
                    DIAGNOSTIC RESULT ENTRY
                  </Text>
                  <View style={styles.pendingPill}>
                    <Text style={styles.pendingPillText}>
                      Pending Verification
                    </Text>
                  </View>
                </View>

                {submitError ? (
                  <View style={styles.errorBanner} accessibilityRole="alert">
                    <Text style={styles.errorBannerText}>{submitError}</Text>
                  </View>
                ) : null}

                {/* Test Name */}
                <AppTextInput
                  label="Test Name *"
                  value={testName}
                  onChangeText={(value) => {
                    setTestName(value);
                    markTouched('testName');
                  }}
                  onBlur={() => markTouched('testName')}
                  placeholder="e.g. Complete Blood Count (CBC)"
                  autoCapitalize="words"
                  editable={authorized}
                  returnKeyType="next"
                  onSubmitEditing={() => resultValueRef.current?.focus()}
                  blurOnSubmit={false}
                  error={touched.testName ? errors.testName : ''}
                />

                {/* Result Value */}
                <AppTextInput
                  ref={resultValueRef}
                  label="Result Value *"
                  value={resultValue}
                  onChangeText={(value) => {
                    setResultValue(value);
                    markTouched('resultValue');
                  }}
                  onBlur={() => markTouched('resultValue')}
                  placeholder="e.g. 13.8 or Negative"
                  editable={authorized}
                  returnKeyType="next"
                  onSubmitEditing={() => unitRef.current?.focus()}
                  blurOnSubmit={false}
                  error={touched.resultValue ? errors.resultValue : ''}
                />

                {/* Measurement Unit */}
                <AppTextInput
                  ref={unitRef}
                  label="Measurement Unit *"
                  value={measurementUnit}
                  onChangeText={(value) => {
                    setMeasurementUnit(value);
                    markTouched('measurementUnit');
                  }}
                  onBlur={() => markTouched('measurementUnit')}
                  placeholder="Select below or enter unit"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={authorized}
                  returnKeyType="next"
                  onSubmitEditing={() => rangeRef.current?.focus()}
                  blurOnSubmit={false}
                  containerStyle={styles.unitInputContainer}
                  error={
                    touched.measurementUnit ? errors.measurementUnit : ''
                  }
                />

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsScroll}
                  keyboardShouldPersistTaps="handled"
                >
                  {COMMON_UNITS.map((unit) => {
                    const isSelected = measurementUnit.trim() === unit;
                    return (
                      <TouchableOpacity
                        key={unit}
                        style={[
                          styles.unitChip,
                          isSelected && styles.unitChipSelected,
                        ]}
                        disabled={!authorized}
                        onPress={() => {
                          setMeasurementUnit(unit);
                          markTouched('measurementUnit');
                        }}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Select unit ${unit}`}
                        accessibilityState={{ selected: isSelected }}
                      >
                        <Text
                          style={[
                            styles.unitChipText,
                            isSelected && styles.unitChipTextSelected,
                          ]}
                        >
                          {unit}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Reference Range */}
                <AppTextInput
                  ref={rangeRef}
                  label="Reference Range *"
                  value={referenceRange}
                  onChangeText={(value) => {
                    setReferenceRange(value);
                    markTouched('referenceRange');
                  }}
                  onBlur={() => markTouched('referenceRange')}
                  placeholder="e.g. 12.0 – 15.5 g/dL"
                  editable={authorized}
                  returnKeyType="next"
                  onSubmitEditing={() => remarksRef.current?.focus()}
                  blurOnSubmit={false}
                  error={touched.referenceRange ? errors.referenceRange : ''}
                />

                {/* Technician Remarks */}
                <Text style={styles.fieldLabel}>Technician Remarks</Text>
                <TextInput
                  ref={remarksRef}
                  style={[
                    styles.remarksInput,
                    remarksFocused && styles.remarksInputFocused,
                    !authorized && styles.remarksInputDisabled,
                  ]}
                  value={remarks}
                  onChangeText={setRemarks}
                  onFocus={() => setRemarksFocused(true)}
                  onBlur={() => setRemarksFocused(false)}
                  placeholder="Observations, dilution notes, QC checks..."
                  placeholderTextColor={colors.placeholder}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  editable={authorized}
                  accessibilityLabel="Technician Remarks"
                />

                {/* Operator Details Card */}
                <View style={styles.operatorBox}>
                  <Text style={styles.sectionOverline}>OPERATOR DETAILS</Text>
                  <View style={styles.operatorRow}>
                    <Text style={styles.operatorLabel}>Name</Text>
                    <Text style={styles.operatorValue}>{operatorName}</Text>
                  </View>
                  <View style={styles.operatorRow}>
                    <Text style={styles.operatorLabel}>Role</Text>
                    <Text style={styles.operatorValue}>{operatorRole}</Text>
                  </View>
                  <View style={styles.operatorRow}>
                    <Text style={styles.operatorLabel}>Email</Text>
                    <Text style={styles.operatorValue}>{operatorEmail}</Text>
                  </View>
                  <View style={[styles.operatorRow, styles.operatorRowLast]}>
                    <Text style={styles.operatorLabel}>Laboratory</Text>
                    <Text style={styles.operatorValue}>{laboratoryLabel}</Text>
                  </View>
                </View>

                {/* Save / Cancel Actions */}
                <AppButton
                  title="Save Results"
                  onPress={handleSave}
                  disabled={!authorized || !isValid}
                  style={styles.saveButton}
                />
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={handleCancel}
                />
              </View>
            </View>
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
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
  },
  sampleBanner: {
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.base,
    backgroundColor: colors.surfaceTint,
    borderColor: colors.primaryBorder,
    ...shadows.xs,
  },
  sampleTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  sampleId: {
    ...typography.sampleId,
    fontSize: fontSizes.md,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
  },
  statusText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  samplePatient: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  sampleStage: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: 2,
  },
  errorBanner: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.base,
  },
  errorBannerText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.dangerDark,
    lineHeight: 18,
  },
  formCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  formHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
    flexWrap: 'wrap',
  },
  sectionOverline: {
    ...typography.overline,
    color: colors.mutedText,
    marginBottom: spacing.xs,
  },
  pendingPill: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  pendingPillText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.warningDark,
    letterSpacing: 0.4,
  },
  unitInputContainer: {
    marginBottom: spacing.sm,
  },
  chipsScroll: {
    paddingBottom: spacing.base,
  },
  unitChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    marginRight: spacing.sm,
  },
  unitChipSelected: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  unitChipText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  unitChipTextSelected: {
    color: colors.secondaryDark,
    fontWeight: fontWeights.semibold,
  },
  fieldLabel: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
  },
  remarksInput: {
    minHeight: 92,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSizes.base,
    color: colors.text,
    marginBottom: spacing.base,
  },
  remarksInputFocused: {
    borderColor: colors.borderFocus,
    borderWidth: borders.medium,
  },
  remarksInputDisabled: {
    backgroundColor: colors.disabledBackground,
    color: colors.mutedText,
  },
  operatorBox: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  operatorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs + 1,
    borderBottomWidth: borders.hairline,
    borderBottomColor: colors.divider,
  },
  operatorRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  operatorLabel: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    paddingRight: spacing.sm,
  },
  operatorValue: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    textAlign: 'right',
    flexShrink: 1,
  },
  saveButton: {
    marginBottom: spacing.md,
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
