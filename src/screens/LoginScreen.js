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
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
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

export default function LoginScreen({
  onLoginPress,
  onRegisterPress,
  onBackPress,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [error, setError] = useState('');

  const passwordInputRef = useRef(null);

  const handleLogin = () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setError('');
    Keyboard.dismiss();

    if (onLoginPress) {
      onLoginPress({ email: trimmedEmail, password });
    }
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    if (error) {
      setError('');
    }
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (error) {
      setError('');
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
                {error ? (
                  <View style={styles.errorBanner} accessibilityRole="alert">
                    <View style={styles.errorDot} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                {/* Email Field */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={[
                      styles.input,
                      focusedField === 'email' && styles.inputFocused,
                    ]}
                    value={email}
                    onChangeText={handleEmailChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="name@laboratory.org"
                    placeholderTextColor={colors.placeholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordInputRef.current?.focus()}
                    blurOnSubmit={false}
                    accessibilityLabel="Email address"
                  />
                </View>

                {/* Password Field with Show / Hide Toggle */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Password</Text>
                  <View
                    style={[
                      styles.passwordWrapper,
                      focusedField === 'password' && styles.inputFocused,
                    ]}
                  >
                    <TextInput
                      ref={passwordInputRef}
                      style={styles.passwordInput}
                      value={password}
                      onChangeText={handlePasswordChange}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Enter your password"
                      placeholderTextColor={colors.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="password"
                      textContentType="password"
                      returnKeyType="done"
                      onSubmitEditing={handleLogin}
                      accessibilityLabel="Password"
                    />
                    <TouchableOpacity
                      style={styles.toggleButton}
                      onPress={() => setShowPassword((prev) => !prev)}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.toggleText}>
                        {showPassword ? 'Hide' : 'Show'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Login Button */}
                <TouchableOpacity
                  style={[theme.commonStyles.buttonPrimary, styles.loginButton]}
                  onPress={handleLogin}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel="Login"
                >
                  <Text style={styles.loginButtonText}>Login</Text>
                </TouchableOpacity>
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
  fieldGroup: {
    marginBottom: spacing.base,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
  },
  input: {
    height: layout.inputHeight,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.base,
    color: colors.text,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.inputHeight,
    backgroundColor: colors.surface,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    fontSize: fontSizes.base,
    color: colors.text,
    paddingVertical: 0,
  },
  inputFocused: {
    borderColor: colors.borderFocus,
    borderWidth: borders.medium,
  },
  toggleButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primarySoft,
    marginLeft: spacing.sm,
  },
  toggleText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  loginButton: {
    width: '100%',
    height: 52,
    marginTop: spacing.sm,
    ...shadows.sm,
  },
  loginButtonText: {
    ...typography.button,
    color: colors.textInverse,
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
