import React from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AppStack from './AppStack';
import AuthStack from './AuthStack';
import {
  borderRadius,
  borders,
  colors,
  fontWeights,
  shadows,
  spacing,
  typography,
} from '../theme/theme';

const labLinkNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.card,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

export default function RootNavigator() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.background}
        />
        <View style={styles.brandMark}>
          <View style={styles.crossVertical} />
          <View style={styles.crossHorizontal} />
        </View>
        <Text style={styles.appName}>
          Lab<Text style={styles.appNameAccent}>Link</Text>
        </Text>
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.spinner}
        />
        <Text style={styles.loadingText}>Checking session...</Text>
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer theme={labLinkNavigationTheme}>
      {user ? (
        <AppStack user={user} onLogout={logout} />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  brandMark: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primarySoft,
    borderWidth: borders.thin,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  crossVertical: {
    position: 'absolute',
    width: 9,
    height: 28,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  crossHorizontal: {
    position: 'absolute',
    width: 28,
    height: 9,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  appName: {
    fontSize: 30,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    letterSpacing: -0.6,
    marginBottom: spacing.lg,
  },
  appNameAccent: {
    color: colors.primary,
  },
  spinner: {
    marginBottom: spacing.md,
  },
  loadingText: {
    ...typography.bodySmall,
    color: colors.mutedText,
  },
});
