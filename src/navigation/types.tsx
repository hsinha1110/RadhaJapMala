import React from 'react';
import { Animated, StyleProp, TextStyle, ViewStyle } from 'react-native';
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

import { QuickActionIconKey } from '@/components/HomeQuickActionIcons/HomeQuickActionIcons';
import { AppColors, ThemeType } from '@/styles/colors';
import { LocalizedString } from '@/constants/data';
import { MalaProgressData } from '@/utils/malaStorage';

// ---------------------------------------------------------------------------
// Drawer Navigation Types & Config
// ---------------------------------------------------------------------------
export type DrawerParamList = {
  Home: NavigatorScreenParams<BottomTabParamList> | undefined;
  Mantras: undefined;
  Aartis: undefined;
  YourProgress: undefined;
  DivyaBhaktiYatra: undefined;
  Settings: undefined;
  AboutUs: undefined;
};

export type DrawerIconKey =
  | 'home'
  | 'mantras'
  | 'aartis'
  | 'yourProgress'
  | 'jaapStreak'
  | 'settings'
  | 'about';
export type HomeNavigationProp = DrawerNavigationProp<DrawerParamList, 'Home'>;
export type HomeScreenProps = DrawerScreenProps<DrawerParamList, 'Home'>;

export type LocalizedMap = {
  hi: string;
  en: string;
  mr: string;
  gu: string;
  bn: string;
  ta: string;
};

export type StreakProgressSnapshot = MalaProgressData & {
  streakDays?: number;
  bestStreakDays?: number;
  lastJapDate?: string;
};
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
  MalaMode: undefined;
  Mantra: undefined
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
  MalaMode: undefined;
  SoundVibrationSettings: undefined;
  GoalSettings: undefined;
  DataBackup: undefined;
  PrivacyPolicy: undefined;
  AboutUs: undefined;
  DivyaBhaktiYatra: undefined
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
  | 'MalaMode'
  | 'Mantra'
  | 'Aarti'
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

export type JapModeTabKey = 'manual' | 'mala' | 'automatic';
export type MilestoneConfig = {
  id: string;
  daysRequired: number;
  titleKey: string;
  subtitleKey: string;
};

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

export type CounterMode = 'manual' | 'automatic' | 'mala';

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


export type MalaRingExternalProps = MalaRingProps;

export interface MalaRingProps {
  palette: AppColors;
  language: string;
  count: number;
  targetCount: number;
  totalBeads?: number;
  isMalaTapEnabled?: boolean;
  radhaAccentText?: string;
  hintText?: string;
  floatingText?: string;
  burst?: number | FloatingBurst;
  animatedOpacity?: Animated.Value | Animated.AnimatedInterpolation<number>;
  animatedTranslateY?: Animated.Value | Animated.AnimatedInterpolation<number>;
  animatedScale?: Animated.Value | Animated.AnimatedInterpolation<number>;
  centerImage?: number | null;
  onPressRing?: () => void;
}

export type AppIconName =
  | 'settings'
  | 'vibration'
  | 'volumeOn'
  | 'volumeOff';

export interface AppSvgIconProps {
  name: AppIconName;
  color?: string;
  size?: number;
}

export type SupportedLang = 'hi' | 'en' | 'mr' | 'bn' | 'gu' | 'ta';

export interface ScreenStrings {
  headerTitle: string;
  ttsTitle: string;
  ttsDesc: string;
  beadTitle: string;
  beadDesc: string;
  malaTitle: string;
  malaDesc: string;
  morningTitle: string;
  morningDesc: string;
  eveningTitle: string;
  eveningDesc: string;
  resetDefaults: string;
}

export interface BackupStrings {
  headerTitle: string;
  localDeviceStorage: string;
  backupExplanation: string;
  lastChecked: string;
  checkStorage: string;
  resetAppData: string;
  backupVerifiedTitle: string;
  backupVerifiedMsgPrefix: string;
  backupVerifiedMsgSuffix: string;
  errorTitle: string;
  backupError: string;
  resetConfirmTitle: string;
  resetConfirmMsg: string;
  cancel: string;
  resetAction: string;
  resetDoneTitle: string;
  resetDoneMsg: string;
}

export interface AboutStrings {
  headerTitle: string;
  appName: string;
  taglineVersion: string;
  description: string;
  shareButton: string;
  shareTitle: string;
}

export interface GoalStrings {
  headerTitle: string;
  currentGoal: string;
  malaUnit: string;
  perMalaSuffix: string;
  goalSavedTitle: string;
  goalSavedPrefix: string;
  goalSavedMiddle: string;
  goalSavedSuffix: string;
}

export interface PolicyStrings {
  headerTitle: string;
  heading: string;
  point1: string;
  point2: string;
  point3: string;
}

export interface StoredRudrakshaState {
  count: number;
  completedMalas: number;
  totalJap: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface AartiItem {
  id: string;
  title: LocalizedString;
  subtitle: LocalizedString;
  lyrics: LocalizedString;
}


export type TabType = 'daily' | 'weekly' | 'monthly';
export type SlotKey = keyof TimeSlots;

export type ProgressIconName =
  | 'malas'
  | 'goal'
  | 'streak'
  | 'bestDay'
  | 'totalJap'
  | 'dailyAvg'
  | 'totalDays'
  | 'activeDays';

export interface TimeSlots {
  morning: number;
  afternoon: number;
  evening: number;
  night: number;
}

export interface DailyRecord {
  count: number;
  slots: TimeSlots;
  updatedAt?: string;
}

export type HistoryMap = Record<string, DailyRecord>;

export interface BarItem {
  label: string;
  value: number;
}

export const HISTORY_STORAGE_KEY = '@radha_jap_mala:daily_history';
export const LEGACY_HISTORY_KEYS = [
  '@radha_naam_jap_daily_history_v1',
  '@radhanaamjap/daily_history_v1',
];
export const GOAL_STORAGE_KEYS = [
  '@radha_naam_jap_daily_goal_v1',
  '@radha_jap_mala:daily_goal',
];

export const EMPTY_SLOTS: TimeSlots = {
  morning: 0,
  afternoon: 0,
  evening: 0,
  night: 0,
};