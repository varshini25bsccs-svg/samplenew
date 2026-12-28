import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { colors } from '../theme/theme';

const Stack = createNativeStackNavigator();

export default function AuthStack({ onAuthSuccess }) {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Welcome">
        {({ navigation }) => (
          <WelcomeScreen
            onLoginPress={() => navigation.navigate('Login')}
            onRegisterPress={() => navigation.navigate('Register')}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Login">
        {({ navigation }) => (
          <LoginScreen
            onBackPress={() => navigation.goBack()}
            onRegisterPress={() => navigation.navigate('Register')}
            onLoginPress={({ email }) => {
              if (onAuthSuccess) {
                onAuthSuccess({
                  name: email.split('@')[0],
                  email,
                  role: 'Lab Technician',
                });
              }
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Register">
        {({ navigation }) => (
          <RegisterScreen
            onBackToLoginPress={() => navigation.navigate('Login')}
            onRegisterPress={({ staffName, email, staffRole }) => {
              if (onAuthSuccess) {
                onAuthSuccess({
                  name: staffName,
                  email,
                  role: staffRole,
                });
              }
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
