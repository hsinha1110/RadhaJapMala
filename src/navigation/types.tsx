import React, { useMemo } from 'react';
import { Animated, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
  DrawerNavigationProp,
  DrawerScreenProps,
} from '@react-navigation/drawer';
import { NavigatorScreenParams } from '@react-navigation/native';
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { QuickActionIconKey } from '@/components/HomeQuickActionIcons/HomeQuickActionIcons';
import { Aartiyaan, BhaktiDiary, Home, Mantra, Settings } from '@/screens';
import { AppColors, ThemeType } from '@/styles/colors';
import { t } from 'i18next';

// ---------------------------------------------------------------------------
// Drawer Navigation Types & Config
// ---------------------------------------------------------------------------

export type DrawerParamList = {
  Home: NavigatorScreenParams<BottomTabParamList> | undefined;
  Mantras: undefined;
  Aartis: undefined;
  Settings: undefined;
  AboutUs: undefined;
};

export type DrawerIconKey = 'home' | 'mantras' | 'aartis' | 'settings' | 'about';

export type HomeNavigationProp = DrawerNavigationProp<DrawerParamList, 'Home'>;
export type HomeScreenProps = DrawerScreenProps<DrawerParamList, 'Home'>;

export interface CustomDrawerContentProps extends DrawerContentComponentProps {
  theme: ThemeType;
}

export interface DrawerFooterProps {
  palette: AppColors;
  versionText?: string;
}

export interface DrawerHeaderBannerProps {
  palette: AppColors;
  topInset: number;
  curveHeight: number;
}

export interface DrawerMenuIconProps {
  name: DrawerIconKey;
  color?: string;
  size?: number;
}

export interface DrawerMenuOption {
  key: DrawerIconKey;
  routeName: string;
  labelKey: string;
  fallbackLabel: string;
}

export interface NavConfig {
  routeName: keyof DrawerParamList;
  label?: string;
  labelKey: string;
  fallbackLabel: string;
  icon: DrawerIconKey;
}


// ---------------------------------------------------------------------------
// Bottom Tab Navigation Types & Config
// ---------------------------------------------------------------------------

export type BottomTabParamList = {
  HomeTab: undefined;
  MantrasTab: undefined;
  AartisTab: undefined;
  DiaryTab: undefined;
  SettingsTab: undefined;
  JapCounter: undefined;
};

export type BottomTabIconKey =
  | 'home'
  | 'mantras'
  | 'aartis'
  | 'diary'
  | 'settings';

export interface TabMenuItem {
  name: keyof BottomTabParamList;
  icon: BottomTabIconKey;
  labelKey: string;
  fallbackLabel: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
}

// ---------------------------------------------------------------------------
// Main Stack Navigation Types
// ---------------------------------------------------------------------------

export type MainStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  MainStack: NavigatorScreenParams<DrawerParamList> | undefined;
  JapCounter: undefined;
};

export type Props = NativeStackScreenProps<MainStackParamList, 'Onboarding'>;
export type SplashNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'Splash'
>;

// ---------------------------------------------------------------------------
// Screen, Component & Quick Action Types
// ---------------------------------------------------------------------------

export interface SplashProps {
  onFinish?: () => void;
}

export type Slide = {
  id: string;
  emoji: string;
  title: string;
  description: string;
};

export interface PrimaryButtonProps {
  title: string;
  loadingTitle?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  buttonStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export type HeaderVariant = 'home' | 'back';

export interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  onMenuPress?: () => void;
  onSettingsPress?: () => void;
  showMenuIcon?: boolean;
}

export interface ExtendedAppHeaderProps extends AppHeaderProps {
  variant?: HeaderVariant;
  onBackPress?: () => void;
  showBadge?: boolean;
  showSettingsIcon?: boolean;
  gradientKey?: string;
}

export interface CurvedHeaderArtProps {
  width: number;
  contentHeight: number;
  curveHeight: number;
  gradientId?: string;
  goldGradientId?: string;
  style?: ViewStyle;
}

export interface SankalpCardProps {
  label?: string;
  targetText?: string;
  mantraTitle?: string;
  currentCount?: number;
  targetCount?: number;
  theme?: ThemeType;
  onPress?: () => void;
}

export interface SadhanaSummaryCardProps {
  title?: string;
  todayJapCount: number;
  completedMalas: number;
  streakDays: number;
  theme?: ThemeType;
  onPress?: () => void;
}

export type FontConfig = {
  regular: string;
  bold: string;
};

export type QuickActionRoute =
  | keyof DrawerParamList
  | 'JapCounter'
  | 'MantrasTab'
  | 'AartisTab'
  | 'DiaryTab'
  | 'SettingsTab'
  | 'JapaCounter'
  | 'MantraList'
  | 'AartiList'
  | 'BhaktiDiary';

export interface QuickActionConfig {
  id: string;
  iconKey: QuickActionIconKey;
  labelKey: string;
  defaultLabel: string;
  routeName: QuickActionRoute;
  isFullWidth?: boolean;
}


export type SettingRowKey =
  | 'language'
  | 'sound'
  | 'vibration'
  | 'goal'
  | 'backup'
  | 'privacy'
  | 'about'
  | 'share';

export interface SettingsScreenProps {
  navigation?: {
    goBack?: () => void;
    navigate?: (routeName: string, params?: Record<string, unknown>) => void;
  };
  theme?: ThemeType;
  onPressSound?: () => void;
  onPressVibration?: () => void;
  onPressGoal?: () => void;
  onPressBackup?: () => void;
  onPressPrivacy?: () => void;
  onPressShare?: () => void;
}

export type JapModeTabKey = 'manual' | 'mala';

export interface ModeTabItem {
  key: JapModeTabKey;
  label: string;
}

export interface ModeTabBarProps {
  tabs: ReadonlyArray<ModeTabItem>;
  activeTab: JapModeTabKey;
  theme: ThemeType;
  language: string;
  onChangeTab: (tab: JapModeTabKey) => void;
}

export const modeTabs: ReadonlyArray<ModeTabItem> = useMemo(
  () => [
    {
      key: 'manual',
      label: t('japCounter.manual', { defaultValue: 'मैनुअल' }),
    },
    {
      key: 'mala',
      label: t('japCounter.malaMode', { defaultValue: 'माला मोड' }),
    },
  ],
  [t],
);


export type CounterMode = 'manual' | 'mala';

export interface PersistedJapState {
  mode: CounterMode;
  count: number;
  targetCount: number;
  completedRounds: number;
  totalMalas: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface CircularStepButtonProps {
  palette: AppColors;
  language: string;
  symbol: '+' | '−';
  onPress: () => void;
  disabled?: boolean;
}
export interface JapStatsRowProps {
  palette: AppColors;
  language: string;
  count: number;
  completedRounds: number;
  totalMalas: number;
}
export interface MalaModeSectionProps {
  palette: AppColors;
  language: string;
  mantraLabel: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  ringProps: MalaRingExternalProps;
  onOpenSettings: () => void;
  onToggleSound: () => void;
  onToggleVibration: () => void;
}


export interface FloatingBurst {
    color: string;
    offsetX: number;
    startY: number;
    endY: number;
}

export interface MalaRingProps {
    palette: AppColors;
    language: string;
    count: number;
    targetCount: number;
    totalBeads: number;
    isMalaTapEnabled: boolean;
    radhaAccentText: string;
    hintText: string;
    floatingText: string;
    burst: FloatingBurst;
    animatedOpacity: Animated.AnimatedInterpolation<number>;
    animatedTranslateY: Animated.AnimatedInterpolation<number>;
    animatedScale: Animated.AnimatedInterpolation<number>;
    centerImage?: number | null;
    onPressRing: () => void;
}

export type MalaRingExternalProps = MalaRingProps;