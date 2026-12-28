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
import {
  generateUniqueSampleId,
  useSamples,
} from '../context/SampleContext';
import { SAMPLE_PRIORITIES, SAMPLE_PRIORITY_LIST } from '../models/sample';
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

const COMMON_TEST_TYPES = [
  'Complete Blood Count (CBC)',
  'Comprehensive Metabolic Panel (CMP)',
  'Thyroid Profile (TSH, T3, T4)',
  'Lipid Profile',
  'HbA1c Glycated Hemoglobin',
  'Urinalysis Complete',
  'Blood Culture & Sensitivity',
  'Cardiac Troponin-I',
];

const PRIORITY_STYLES = {
  [SAMPLE_PRIORITIES.ROUTINE]: {
    color: colors.secondaryDark,
    background: colors.secondarySoft,
    border: colors.secondary,
  },
  [SAMPLE_PRIORITIES.URGENT]: {
    color: colors.warningDark,
    background: colors.warningSoft,
    border: colors.warning,
  },
  [SAMPLE_PRIORITIES.STAT]: {
    color: colors.dangerDark,
    background: colors.dangerSoft,
    border: colors.danger,
  },
};

function formatNowForInput(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function parseCollectionDateTime(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return null;
  }

  const normalized = trimmed.replace(' ', 'T');
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export default function AddSampleScreen({
  navigation,
  onSaveSuccess,
  onCancelPress,
}) {
  const { samples, addSample } = useSamples();

  const [patientReference, setPatientReference] = useState('');
  const [testType, setTestType] = useState('');
  const [collectionDateTime, setCollectionDateTime] = useState(() =>
    formatNowForInput()
  );
  const [priority, setPriority] = useState(SAMPLE_PRIORITIES.ROUTINE);
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState({});
  const [notesFocused, setNotesFocused] = useState(false);

  const testTypeRef = useRef(null);
  const collectionRef = useRef(null);
  const notesRef = useRef(null);

  const previewSampleId = useMemo(
    () => generateUniqueSampleId(samples),
    [samples]
  );

  const errors = useMemo(() => {
    const next = {};

    if (!patientReference.trim()) {
      next.patientReference = 'Patient reference is required.';
    }

    if (!testType.trim()) {
      next.testType = 'Test type is required.';
    }

    if (!collectionDateTime.trim()) {
      next.collectionDateTime = 'Collection date and time is required.';
    } else if (!parseCollectionDateTime(collectionDateTime)) {
      next.collectionDateTime = 'Use a valid format (e.g. 2026-12-28 09:30).';
    }

    if (!priority) {
      next.priority = 'Select a sample priority.';
    }

    return next;
  }, [patientReference, testType, collectionDateTime, priority]);

  const isValid = Object.keys(errors).length === 0;

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleSetNow = () => {
    setCollectionDateTime(formatNowForInput());
    markTouched('collectionDateTime');
  };

  const handleSave = () => {
    setTouched({
      patientReference: true,
      testType: true,
      collectionDateTime: true,
      priority: true,
    });

    if (!isValid) {
      return;
    }

    const parsedDate = parseCollectionDateTime(collectionDateTime);
    const createdSample = addSample({
      patientReference: patientReference.trim(),
      testType: testType.trim(),
      collectionDate: parsedDate
        ? parsedDate.toISOString()
        : collectionDateTime.trim(),
      priority,
      notes: notes.trim(),
    });

    Keyboard.dismiss();

    if (onSaveSuccess) {
      onSaveSuccess(createdSample);
      return;
    }

    Alert.alert(
      'Sample Registered',
      `${createdSample.sampleId} has been registered successfully.`,
      [
        {
          text: 'OK',
          onPress: () => {
            if (navigation?.canGoBack()) {
              navigation.goBack();
            } else if (navigation?.navigate) {
              navigation.navigate('Samples');
            }
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Keyboard.dismiss();
    if (onCancelPress) {
      onCancelPress();
      return;
    }

    if (navigation?.canGoBack()) {
      navigation.goBack();
    } else if (navigation?.navigate) {
      navigation.navigate('Samples');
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
              {/* Auto-generated Sample ID Banner */}
              <View style={styles.idBanner}>
                <View>
                  <Text style={styles.idBannerLabel}>
                    AUTO-GENERATED SAMPLE ID
                  </Text>
                  <Text style={styles.idBannerValue}>{previewSampleId}</Text>
                </View>
                <View style={styles.idBadge}>
                  <Text style={styles.idBadgeText}>NEW</Text>
                </View>
              </View>

              {/* Form Card */}
              <View style={[theme.commonStyles.card, styles.formCard]}>
                {/* Patient Reference */}
                <AppTextInput
                  label="Patient Reference *"
                  value={patientReference}
                  onChangeText={(value) => {
                    setPatientReference(value);
                    markTouched('patientReference');
                  }}
                  onBlur={() => markTouched('patientReference')}
                  placeholder="PT-4027 · Jordan Lee (M, 38)"
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => testTypeRef.current?.focus()}
                  blurOnSubmit={false}
                  error={
                    touched.patientReference ? errors.patientReference : ''
                  }
                />

                {/* Test Type */}
                <AppTextInput
                  ref={testTypeRef}
                  label="Test Type *"
                  value={testType}
                  onChangeText={(value) => {
                    setTestType(value);
                    markTouched('testType');
                  }}
                  onBlur={() => markTouched('testType')}
                  placeholder="Select below or enter test panel"
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => collectionRef.current?.focus()}
                  blurOnSubmit={false}
                  containerStyle={styles.testTypeInputContainer}
                  error={touched.testType ? errors.testType : ''}
                />

                {/* Common test quick-select chips */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsScroll}
                  keyboardShouldPersistTaps="handled"
                >
                  {COMMON_TEST_TYPES.map((item) => {
                    const isSelected =
                      testType.trim().toLowerCase() === item.toLowerCase();

                    return (
                      <TouchableOpacity
                        key={item}
                        style={[
                          styles.testChip,
                          isSelected && styles.testChipSelected,
                        ]}
                        onPress={() => {
                          setTestType(item);
                          markTouched('testType');
                        }}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Select test type ${item}`}
                        accessibilityState={{ selected: isSelected }}
                      >
                        <Text
                          style={[
                            styles.testChipText,
                            isSelected && styles.testChipTextSelected,
                          ]}
                        >
                          {item}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* Collection Date and Time */}
                <View style={styles.collectionHeader}>
                  <Text style={styles.inlineLabel}>
                    Collection Date and Time *
                  </Text>
                  <TouchableOpacity
                    style={styles.nowPill}
                    onPress={handleSetNow}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Set collection date and time to now"
                  >
                    <Text style={styles.nowPillText}>Set Now</Text>
                  </TouchableOpacity>
                </View>
                <AppTextInput
                  ref={collectionRef}
                  value={collectionDateTime}
                  onChangeText={(value) => {
                    setCollectionDateTime(value);
                    markTouched('collectionDateTime');
                  }}
                  onBlur={() => markTouched('collectionDateTime')}
                  placeholder="YYYY-MM-DD HH:MM"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => notesRef.current?.focus()}
                  blurOnSubmit={false}
                  helperText="Format: YYYY-MM-DD HH:MM"
                  accessibilityLabel="Collection Date and Time"
                  error={
                    touched.collectionDateTime
                      ? errors.collectionDateTime
                      : ''
                  }
                />

                {/* Sample Priority */}
                <Text style={styles.fieldLabel}>Sample Priority *</Text>
                <View style={styles.priorityRow}>
                  {SAMPLE_PRIORITY_LIST.map((option) => {
                    const isSelected = priority === option;
                    const themeStyle = PRIORITY_STYLES[option];

                    return (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.priorityChip,
                          isSelected && {
                            backgroundColor: themeStyle.background,
                            borderColor: themeStyle.border,
                          },
                        ]}
                        onPress={() => {
                          setPriority(option);
                          markTouched('priority');
                        }}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Select priority ${option}`}
                        accessibilityState={{ selected: isSelected }}
                      >
                        <Text
                          style={[
                            styles.priorityChipText,
                            isSelected && {
                              color: themeStyle.color,
                              fontWeight: fontWeights.bold,
                            },
                          ]}
                        >
                          {option}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Additional Notes (Optional) */}
                <Text style={styles.fieldLabel}>Additional Notes</Text>
                <TextInput
                  ref={notesRef}
                  style={[
                    styles.notesInput,
                    notesFocused && styles.notesInputFocused,
                  ]}
                  value={notes}
                  onChangeText={setNotes}
                  onFocus={() => setNotesFocused(true)}
                  onBlur={() => setNotesFocused(false)}
                  placeholder="Fasting status, tube condition, special handling..."
                  placeholderTextColor={colors.placeholder}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  accessibilityLabel="Additional Notes"
                />

                {/* Actions */}
                <View style={styles.actionsContainer}>
                  <AppButton
                    title="Save Sample"
                    onPress={handleSave}
                    variant="primary"
                    disabled={!isValid}
                    style={styles.saveButton}
                  />
                  <AppButton
                    title="Cancel"
                    onPress={handleCancel}
                    variant="outline"
                  />
                </View>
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
  idBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    marginBottom: spacing.base,
  },
  idBannerLabel: {
    ...typography.overline,
    color: colors.primaryDark,
    marginBottom: 2,
  },
  idBannerValue: {
    ...typography.sampleId,
    fontSize: fontSizes.lg,
    color: colors.primaryDark,
  },
  idBadge: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  idBadgeText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.textInverse,
    letterSpacing: 0.8,
  },
  formCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  testTypeInputContainer: {
    marginBottom: spacing.sm,
  },
  chipsScroll: {
    paddingBottom: spacing.base,
    paddingRight: spacing.sm,
  },
  testChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginRight: spacing.sm,
  },
  testChipSelected: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  testChipText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  testChipTextSelected: {
    color: colors.secondaryDark,
    fontWeight: fontWeights.semibold,
  },
  collectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs + 2,
  },
  inlineLabel: {
    ...typography.label,
  },
  nowPill: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
  },
  nowPillText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  fieldLabel: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
  },
  priorityChip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.xxs + 1,
  },
  priorityChipText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  notesInput: {
    minHeight: 96,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSizes.base,
    color: colors.text,
    marginBottom: spacing.xl,
  },
  notesInputFocused: {
    borderColor: colors.borderFocus,
    borderWidth: borders.medium,
  },
  actionsContainer: {
    marginTop: spacing.xs,
  },
  saveButton: {
    marginBottom: spacing.md,
  },
});
