import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddSampleScreen from '../screens/AddSampleScreen';
import BarcodeScannerScreen from '../screens/BarcodeScannerScreen';
import DashboardScreen from '../screens/DashboardScreen';
import DelayedAlertsScreen from '../screens/DelayedAlertsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import ResultEntryScreen from '../screens/ResultEntryScreen';
import ResultVerificationScreen from '../screens/ResultVerificationScreen';
import SampleDetailsScreen from '../screens/SampleDetailsScreen';
import SamplesListScreen from '../screens/SamplesListScreen';
import SamplesScreen from '../screens/SamplesScreen';
import { colors, fontSizes, fontWeights } from '../theme/theme';

const Stack = createNativeStackNavigator();

export default function AppStack({ user, onLogout }) {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          color: colors.text,
          fontSize: fontSizes.lg,
          fontWeight: fontWeights.semibold,
        },
        headerShadowVisible: true,
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen
        name="Dashboard"
        options={{ title: 'LabLink Dashboard' }}
      >
        {(props) => (
          <DashboardScreen
            {...props}
            user={user}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>

      <Stack.Screen
        name="Samples"
        component={SamplesScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Registered Samples',
        })}
      />

      <Stack.Screen
        name="AddSample"
        component={AddSampleScreen}
        options={{ title: 'Register New Sample' }}
      />

      <Stack.Screen
        name="SampleDetails"
        component={SampleDetailsScreen}
        options={({ route }) => ({
          title: route.params?.sampleId || 'Sample Details',
        })}
      />

      <Stack.Screen
        name="ResultEntry"
        component={ResultEntryScreen}
        options={{ title: 'Test Result Entry' }}
      />

      <Stack.Screen
        name="ResultVerification"
        component={ResultVerificationScreen}
        options={{ title: 'Result Verification' }}
      />

      <Stack.Screen
        name="DelayedAlerts"
        component={DelayedAlertsScreen}
        options={{ title: 'Delayed Sample Alerts' }}
      />

      <Stack.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ title: 'Verified Reports' }}
      />

      <Stack.Screen
        name="BarcodeScanner"
        component={BarcodeScannerScreen}
        options={{ title: 'Scan Barcode' }}
      />

      <Stack.Screen
        name="SamplesList"
        component={SamplesListScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Samples',
        })}
      />
    </Stack.Navigator>
  );
}
