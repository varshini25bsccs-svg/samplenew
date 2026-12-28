import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { SampleProvider } from './src/context/SampleContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SampleProvider>
          <RootNavigator />
        </SampleProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
