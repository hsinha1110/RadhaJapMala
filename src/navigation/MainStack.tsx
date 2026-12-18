
import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { MainStackParamList } from '@/navigation/types';
import DrawerStack from '@/navigation/DrawerStack';
import { DataBackup, DivyaBhaktiYatra, GoalSettings, Onboarding, PrivacyPolicy, SoundVibrationSettings, Splash } from '@/screens';

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainStack: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      <Stack.Screen
        name="Splash"
        component={Splash}
      />

      <Stack.Screen
        name="Onboarding"
        component={Onboarding}
      />

      <Stack.Screen
        name="MainStack"
        component={DrawerStack}
      />

      <Stack.Screen
        name="SoundVibrationSettings"
        component={SoundVibrationSettings}
      />

      <Stack.Screen
        name="GoalSettings"
        component={GoalSettings}
      />

      <Stack.Screen
        name="DataBackup"
        component={DataBackup}
      />

      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicy}
      />

      <Stack.Screen
        name="DivyaBhaktiYatra"
        component={DivyaBhaktiYatra}
      />
    </Stack.Navigator>
  );
};

export default memo(MainStack);
