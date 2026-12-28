import React, { useRef, useState } from 'react';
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
  const [staffName, setStaffName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [errors, setErrors] = useState({});

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const roleRef = useRef(null);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = staffName.trim();
    const trimmedEmail = email.trim();
    const trimmedRole = staffRole.trim();

    if (!trimmedName) {
      nextErrors.staffName = 'Staff name is required.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!trimmedRole) {
      nextErrors.staffRole = 'Select or enter a staff role.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) {
      return;
    }

    Keyboard.dismiss();

    if (onRegisterPress) {
      onRegisterPress({
        staffName: staffName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        staffRole: staffRole.trim(),
      });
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
                <AppTextInput
                  label="Staff Name"
                  value={staffName}
                  onChangeText={(value) => {
                    setStaffName(value);
                    clearFieldError('staffName');
                  }}
                  placeholder="Dr. Sarah Jenkins"
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  blurOnSubmit={false}
                  error={errors.staffName}
                />

                <AppTextInput
                  ref={emailRef}
                  label="Email Address"
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearFieldError('email');
                  }}
                  placeholder="name@laboratory.org"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  blurOnSubmit={false}
                  error={errors.email}
                />

                <AppTextInput
                  ref={passwordRef}
                  label="Password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearFieldError('password');
                  }}
                  placeholder="Create a password"
                  secureTextEntry
                  showPasswordToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                  blurOnSubmit={false}
                  helperText="Minimum 6 characters"
                  error={errors.password}
                />

                <AppTextInput
                  ref={confirmPasswordRef}
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearFieldError('confirmPassword');
                  }}
                  placeholder="Re-enter your password"
                  secureTextEntry
                  showPasswordToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => roleRef.current?.focus()}
                  blurOnSubmit={false}
                  error={errors.confirmPassword}
                />

                <AppTextInput
                  ref={roleRef}
                  label="Staff Role"
                  value={staffRole}
                  onChangeText={(value) => {
                    setStaffRole(value);
                    clearFieldError('staffRole');
                  }}
                  placeholder="Select below or enter your role"
                  autoCapitalize="words"
                  returnKeyType="done"
                  onSubmitEditing={handleRegister}
                  containerStyle={styles.roleInputContainer}
                  error={errors.staffRole}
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
                          clearFieldError('staffRole');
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
