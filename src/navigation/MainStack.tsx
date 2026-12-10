import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from '@/navigation/types';
import { Splash, Onboarding, JapCounter } from '@/screens/index';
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
    </Stack.Navigator>
  );
};

export default MainStack;