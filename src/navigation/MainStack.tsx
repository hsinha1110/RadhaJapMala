import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from '@/navigation/types';
import {
  Splash,
  Onboarding,
  SoundVibrationSettings,
  GoalSettings,
  DataBackup,
  PrivacyPolicy,
  DivyaBhaktiYatra,
} from '@/screens/index';
import DrawerStack from '@/navigation/DrawerStack';

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Splash" component={Splash} />
      <Stack.Screen name="Onboarding" component={Onboarding} />
      <Stack.Screen name="MainStack" component={DrawerStack} />
      <Stack.Screen name="SoundVibrationSettings" component={SoundVibrationSettings} />
      <Stack.Screen name="GoalSettings" component={GoalSettings} />
      <Stack.Screen name="DataBackup" component={DataBackup} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
      <Stack.Screen name="DivyaBhaktiYatra" component={DivyaBhaktiYatra} />

    </Stack.Navigator>
  );
};

export default MainStack;