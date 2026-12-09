
import { ThemeType } from '@/styles/colors';
import {
  DrawerContentComponentProps,
  DrawerNavigationProp,
  DrawerScreenProps,
} from '@react-navigation/drawer';

import { NavigatorScreenParams } from '@react-navigation/native';

import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';

// ----------------------------------
// Drawer Navigation Types
// ----------------------------------

export type DrawerParamList = {
  Home: undefined;
  Settings: undefined;
};

// ----------------------------------
// Main Stack Navigation Types
// ----------------------------------

export type MainStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  MainStack: NavigatorScreenParams<DrawerParamList> | undefined;
};

// ----------------------------------
// Main Stack Screen Props
// ----------------------------------

export type Props = NativeStackScreenProps<
  MainStackParamList,
  'Onboarding'
>;

export type SplashNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'Splash'
>;

// ----------------------------------
// Drawer Navigation Props
// ----------------------------------

export type HomeNavigationProp = DrawerNavigationProp<
  DrawerParamList,
  'Home'
>;

export type HomeScreenProps = DrawerScreenProps<
  DrawerParamList,
  'Home'
>;

export type SettingsScreenProps = DrawerScreenProps<
  DrawerParamList,
  'Settings'
>;

// ----------------------------------
// Splash Props
// ----------------------------------

export interface SplashProps {
  onFinish?: () => void;
}

// ----------------------------------
// Primary Button Props
// ----------------------------------

export interface PrimaryButtonProps {
  title: string;
  loadingTitle?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  buttonStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

// ----------------------------------
// App Header Props
// ----------------------------------

export interface AppHeaderProps {
  title?: string;
  onMenuPress?: () => void;
  onSettingsPress?: () => void;
}

// ----------------------------------
// Onboarding Slide
// ----------------------------------

export type Slide = {
  id: string;
  emoji: string;
  title: string;
  description: string;
};

// ----------------------------------
// Font Configuration
// ----------------------------------

export type FontConfig = {
  regular: string;
  bold: string;
};
export type DrawerIconKey = 'home' | 'mantras' | 'aartis' | 'settings' | 'about';

export interface CustomDrawerContentProps extends DrawerContentComponentProps {
    theme: ThemeType;
}

export interface NavConfig {
    routeName: string;
    labelKey: string;
    fallbackLabel: string;
    icon: DrawerIconKey;
}
