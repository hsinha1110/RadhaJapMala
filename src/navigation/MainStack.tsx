import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from './types';
import { Splash, Onboarding } from '../screens';
import DrawerStack from './DrawerStack'; // ya jahan bhi DrawerStack file rakhi hai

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