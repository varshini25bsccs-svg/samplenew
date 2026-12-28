import React, { useState } from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import AppStack from './AppStack';
import AuthStack from './AuthStack';
import { colors } from '../theme/theme';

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
  const [user, setUser] = useState(null);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <NavigationContainer theme={labLinkNavigationTheme}>
      {user ? (
        <AppStack user={user} onLogout={handleLogout} />
      ) : (
        <AuthStack onAuthSuccess={handleAuthSuccess} />
      )}
    </NavigationContainer>
  );
}
