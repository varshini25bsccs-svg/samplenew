import React, { useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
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

import {
  MIN_PASSWORD_LENGTH,
  validateRegistrationForm,
} from '../utils/validation';

const STAFF_ROLES = [
  'Lab Technician',
  'Phlebotomist',
  'Pathologist',
  'Admin',
];

export default function RegisterScreen({
  onRegisterPress,
  onBackToLoginPress,
}) {
  const { register } = useAuth();

  const [staffName, setStaffName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [touched, setTouched] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const roleRef = useRef(null);

  const { errors, isValid } = useMemo(
    () =>
      validateRegistrationForm({
        staffName,
        email,
        password,
        confirmPassword,
        staffRole,
      }),
    [staffName, email, password, confirmPassword, staffRole]
  );

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleRegister = async () => {
    setTouched({
      staffName: true,
      email: true,
      password: true,
      confirmPassword: true,
      staffRole: true,
    });
    setAuthError('');

    if (!isValid || isSubmitting) {
      return;
    }

    Keyboard.dismiss();
    setIsSubmitting(true);

    try {
      const payload = {
        staffName: staffName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        staffRole: staffRole.trim(),
      };
      const result = await register(payload);

      if (!result.success) {
        setAuthError(result.error || 'Unable to register account.');
        return;
      }

      if (onRegisterPress) {
        onRegisterPress(result.user);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />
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
              {/* Header */}
              <View style={styles.headerSection}>
                <View style={styles.brandMark}>
                  <View style={styles.crossVertical} />
                  <View style={styles.crossHorizontal} />
                </View>
                <Text style={styles.appName}>
                  Lab<Text style={styles.appNameAccent}>Link</Text>
                </Text>
                <Text style={styles.title}>Create Staff Account</Text>
                <Text style={styles.subtitle}>
                  Register to track diagnostic specimens and manage lab reports.
                </Text>
              </View>

              {/* Registration Form Card */}
              <View style={[theme.commonStyles.card, styles.formCard]}>
                {authError ? (
                  <View style={styles.errorBanner} accessibilityRole="alert">
                    <View style={styles.errorDot} />
                    <Text style={styles.errorText}>{authError}</Text>
                  </View>
                ) : null}

                <AppTextInput
                  label="Staff Name"
                  value={staffName}
                  onChangeText={(value) => {
                    setStaffName(value);
                    markTouched('staffName');
                    if (authError) {
                      setAuthError('');
                    }
                  }}
                  onBlur={() => markTouched('staffName')}
                  placeholder="Dr. Sarah Jenkins"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  blurOnSubmit={false}
                  error={touched.staffName ? errors.staffName : ''}
                />

                <AppTextInput
                  ref={emailRef}
                  label="Email Address"
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    markTouched('email');
                    if (authError) {
                      setAuthError('');
                    }
                  }}
                  onBlur={() => markTouched('email')}
                  placeholder="name@laboratory.org"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  blurOnSubmit={false}
                  error={touched.email ? errors.email : ''}
                />

                <AppTextInput
                  ref={passwordRef}
                  label="Password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    markTouched('password');
                  }}
                  onBlur={() => markTouched('password')}
                  placeholder="Create a password"
                  secureTextEntry
                  showPasswordToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                  blurOnSubmit={false}
                  helperText={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                  error={touched.password ? errors.password : ''}
                />

                <AppTextInput
                  ref={confirmPasswordRef}
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    markTouched('confirmPassword');
                  }}
                  onBlur={() => markTouched('confirmPassword')}
                  placeholder="Re-enter your password"
                  secureTextEntry
                  showPasswordToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => roleRef.current?.focus()}
                  blurOnSubmit={false}
                  error={touched.confirmPassword ? errors.confirmPassword : ''}
                />

                <AppTextInput
                  ref={roleRef}
                  label="Staff Role"
                  value={staffRole}
                  onChangeText={(value) => {
                    setStaffRole(value);
                    markTouched('staffRole');
                  }}
                  onBlur={() => markTouched('staffRole')}
                  placeholder="Select below or enter your role"
                  autoCapitalize="words"
                  returnKeyType="done"
                  onSubmitEditing={handleRegister}
                  containerStyle={styles.roleInputContainer}
                  error={touched.staffRole ? errors.staffRole : ''}
                />

                {/* Quick-select role chips */}
                <View style={styles.rolesWrap}>
                  {STAFF_ROLES.map((role) => {
                    const isSelected =
                      staffRole.trim().toLowerCase() === role.toLowerCase();

                    return (
                      <TouchableOpacity
                        key={role}
                        style={[
                          styles.roleChip,
                          isSelected && styles.roleChipSelected,
                        ]}
                        onPress={() => {
                          setStaffRole(role);
                          markTouched('staffRole');
                        }}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Select role ${role}`}
                        accessibilityState={{ selected: isSelected }}
                      >
                        <Text
                          style={[
                            styles.roleChipText,
                            isSelected && styles.roleChipTextSelected,
                          ]}
                        >
                          {role}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Primary & Secondary Actions */}
                <AppButton
                  title="Register"
                  onPress={handleRegister}
                  variant="primary"
                  disabled={!isValid}
                  loading={isSubmitting}
                  style={styles.registerButton}
                />

                <AppButton
                  title="Back to Login"
                  onPress={onBackToLoginPress}
                  variant="outline"
                  style={styles.backButton}
                />
              </View>

              {/* Footer */}
              <Text style={styles.footerText}>
                Authorized laboratory personnel only · LabLink
              </Text>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: borders.thin,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.xs,
  },
  crossVertical: {
    position: 'absolute',
    width: 7,
    height: 22,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  crossHorizontal: {
    position: 'absolute',
    width: 22,
    height: 7,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  appName: {
    fontSize: 26,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: spacing.xs,
  },
  appNameAccent: {
    color: colors.primary,
  },
  title: {
    ...typography.h2,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 20,
  },
  formCard: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    ...shadows.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.base,
  },
  errorDot: {
    width: 7,
    height: 7,
    borderRadius: borderRadius.full,
    backgroundColor: colors.danger,
    marginRight: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.danger,
  },
  roleInputContainer: {
    marginBottom: spacing.sm,
  },
  rolesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.lg,
  },
  roleChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  roleChipSelected: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  roleChipText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  roleChipTextSelected: {
    color: colors.secondaryDark,
    fontWeight: fontWeights.semibold,
  },
  registerButton: {
    marginBottom: spacing.md,
  },
  backButton: {
    marginBottom: spacing.none,
  },
  footerText: {
    ...typography.caption,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
