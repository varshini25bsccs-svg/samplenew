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
import { MIN_PASSWORD_LENGTH, validateLoginForm } from '../utils/validation';

export default function LoginScreen({
  onLoginPress,
  onRegisterPress,
  onBackPress,
}) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordInputRef = useRef(null);

  const { errors, isValid } = useMemo(
    () => validateLoginForm({ email, password }),
    [email, password]
  );

  const markTouched = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleLogin = async () => {
    setTouched({ email: true, password: true });
    setAuthError('');

    if (!isValid || isSubmitting) {
      return;
    }

    Keyboard.dismiss();
    setIsSubmitting(true);

    try {
      const credentials = { email: email.trim(), password };
      const result = await login(credentials);

      if (!result.success) {
        setAuthError(result.error || 'Invalid login details');
        return;
      }

      if (onLoginPress) {
        onLoginPress(result.user);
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
              {/* Optional back control when navigated from WelcomeScreen */}
              {onBackPress ? (
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={onBackPress}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                >
                  <Text style={styles.backButtonText}>‹ Back</Text>
                </TouchableOpacity>
              ) : null}

              {/* Brand Header */}
              <View style={styles.headerSection}>
                <View style={styles.brandMark}>
                  <View style={styles.crossVertical} />
                  <View style={styles.crossHorizontal} />
                </View>
                <Text style={styles.appName}>
                  Lab<Text style={styles.appNameAccent}>Link</Text>
                </Text>
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>
                  Sign in to access diagnostic samples and lab reports.
                </Text>
              </View>

              {/* Login Form Card */}
              <View style={[theme.commonStyles.card, styles.formCard]}>
                {authError ? (
                  <View style={styles.errorBanner} accessibilityRole="alert">
                    <View style={styles.errorDot} />
                    <Text style={styles.errorText}>{authError}</Text>
                  </View>
                ) : null}

                <AppTextInput
                  label="Email"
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
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                  blurOnSubmit={false}
                  accessibilityLabel="Email address"
                  error={touched.email ? errors.email : ''}
                />

                <AppTextInput
                  ref={passwordInputRef}
                  label="Password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    markTouched('password');
                    if (authError) {
                      setAuthError('');
                    }
                  }}
                  onBlur={() => markTouched('password')}
                  placeholder="Enter your password"
                  secureTextEntry
                  showPasswordToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  accessibilityLabel="Password"
                  helperText={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
                  error={touched.password ? errors.password : ''}
                />

                <AppButton
                  title="Login"
                  onPress={handleLogin}
                  disabled={!isValid}
                  loading={isSubmitting}
                  style={styles.loginButton}
                />
              </View>

              {/* Register Link */}
              <View style={styles.registerRow}>
                <TouchableOpacity
                  onPress={onRegisterPress}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="New here? Register"
                >
                  <Text style={styles.registerPrompt}>
                    New here?{' '}
                    <Text style={styles.registerLink}>Register</Text>
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Footer */}
              <Text style={styles.footerText}>
                Protected clinical access · LabLink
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
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
    marginBottom: spacing.md,
  },
  backButtonText: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  brandMark: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: borders.thin,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadows.xs,
  },
  crossVertical: {
    position: 'absolute',
    width: 8,
    height: 24,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  crossHorizontal: {
    position: 'absolute',
    width: 24,
    height: 8,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  appName: {
    fontSize: 28,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    letterSpacing: -0.6,
    marginBottom: spacing.sm,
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
    maxWidth: 300,
    lineHeight: 20,
  },
  formCard: {
    width: '100%',
    maxWidth: 420,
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
  loginButton: {
    marginTop: spacing.sm,
  },
  registerRow: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  registerPrompt: {
    ...typography.bodySmall,
    color: colors.mutedText,
    fontSize: fontSizes.md,
  },
  registerLink: {
    color: colors.primary,
    fontWeight: fontWeights.bold,
  },
  footerText: {
    ...typography.caption,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});
