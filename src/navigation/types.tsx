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
import { AppColors, ThemeType } from '@/styles/colors';
import { LocalizedString } from '@/constants/data';
import { MalaProgressData } from '@/utils/malaStorage';
import useHomeStyles from '@/screens/main/Home/styles';
import FontFamily from '@/styles/fontFamily';
import { AartiDataItem, AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModal';
import type useAartisStyles from '@/screens/main/Aartiyaan/styles';
import { MantraItem } from '@/utils/mantraStorage';
import useMantraStyles from '@/screens/main/Mantra/styles';
import { HomeQuickActionIconKey } from '@/components/HomeQuickActionIcons/HomeQuickActionIconsProps';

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

export type Slide = {
  id: string;
  emoji: string;
  title: string;
  description: string;
};
export type HeaderVariant = 'home' | 'back';

export type FontConfig = {
  regular: string;
  bold: string;
};
export type SupportedLang = 'hi' | 'en' | 'mr' | 'bn' | 'gu' | 'ta';

export type AppIconName =
  | 'settings'
  | 'vibration'
  | 'volumeOn'
  | 'volumeOff';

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

export type SettingRowKey =
  | 'language'
  | 'sound'
  | 'vibration'
  | 'goal'
  | 'backup'
  | 'privacy'
  | 'about'
  | 'share';

export type CounterMode = 'manual' | 'automatic' | 'mala';

export type JapModeTabKey = 'manual' | 'mala' | 'automatic';
export type MilestoneConfig = {
  id: string;
  daysRequired: number;
  titleKey: string;
  subtitleKey: string;
};
export type StreakAwareProgress = MalaProgressData & {
  completedMalas?: number;
  totalJap?: number;
  streakDays?: number;
  bestStreakDays?: number;
  lastJapDate?: string;
};
export type HistoryMap = Record<string, DailyRecord>;
export type MalaRingExternalProps = MalaRingProps;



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


export interface SplashProps {
  onFinish?: () => void;
}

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

export interface TabMenuItem {
  name: keyof BottomTabParamList;
  icon: BottomTabIconKey;
  labelKey: string;
  fallbackLabel: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
}
export interface PrimaryButtonProps {
  title: string;
  loadingTitle?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  buttonStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}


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

export interface QuickActionConfig {
  id: string;
  iconKey: HomeQuickActionIconKey;
  labelKey: string;
  defaultLabel: string;
  routeName: QuickActionRoute;
  isFullWidth?: boolean;
}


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

export interface AppSvgIconProps {
  name: AppIconName;
  color?: string;
  size?: number;
}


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


export type ProgressWithStreak = MalaProgressData & {
  streakDays?: number;
};
export type HomeStyles = ReturnType<typeof useHomeStyles>;

export interface QuickActionTileProps {
  iconKey: string;
  label: string;
  routeName: QuickActionRoute;
  isBottomPair: boolean;
  theme: ThemeType;
  styles: HomeStyles;
  onPress: (routeName: QuickActionRoute) => void;
}



export interface SoundVibrationPrefs {
  ttsEnabled?: boolean;
  beadVibration?: boolean;
  malaCompleteVibration?: boolean;
}



export interface SoundVibrationPrefs {
  malaCompleteVibration?: boolean;
}

export interface FontSet {
  regular: string;
  medium: string;
  semiBold: string;
}

export const FONT_MAP: Record<string, FontSet> = {
  hi: {
    regular: FontFamily.NotoSansDevanagariRegular || FontFamily.InterRegular || 'System',
    medium: FontFamily.NotoSansDevanagariMedium || FontFamily.InterMedium || 'System',
    semiBold: FontFamily.NotoSansDevanagariSemiBold || FontFamily.InterSemiBold || 'System',
  },
  mr: {
    regular: FontFamily.NotoSansDevanagariRegular || FontFamily.InterRegular || 'System',
    medium: FontFamily.NotoSansDevanagariMedium || FontFamily.InterMedium || 'System',
    semiBold: FontFamily.NotoSansDevanagariSemiBold || FontFamily.InterSemiBold || 'System',
  },
  ta: {
    regular: FontFamily.NotoSansTamilRegular || FontFamily.InterRegular || 'System',
    medium: FontFamily.NotoSansTamilMedium || FontFamily.InterMedium || 'System',
    semiBold: FontFamily.NotoSansTamilSemiBold || FontFamily.InterSemiBold || 'System',
  },
  gu: {
    regular: FontFamily.NotoSansGujaratiRegular || FontFamily.InterRegular || 'System',
    medium: FontFamily.NotoSansGujaratiMedium || FontFamily.InterMedium || 'System',
    semiBold: FontFamily.NotoSansGujaratiSemiBold || FontFamily.InterSemiBold || 'System',
  },
  bn: {
    regular: FontFamily.NotoSansBengaliRegular || FontFamily.InterRegular || 'System',
    medium: FontFamily.NotoSansBengaliMedium || FontFamily.InterMedium || 'System',
    semiBold: FontFamily.NotoSansBengaliSemiBold || FontFamily.InterSemiBold || 'System',
  },
  en: {
    regular: FontFamily.InterRegular || 'System',
    medium: FontFamily.InterMedium || 'System',
    semiBold: FontFamily.InterSemiBold || 'System',
  },
};



export const INDIC_LANGS = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);

export interface AartiRowProps {
  item: AartiDataItem;
  language: AartiLangCode;
  theme?: ThemeType;
  styles: ReturnType<typeof useAartisStyles>;
  onSelect: (item: AartiDataItem) => void;
}

export interface AartiRowProps {
  item: AartiDataItem;
  language: AartiLangCode;
  styles: ReturnType<typeof useAartisStyles>;
  onSelect: (item: AartiDataItem) => void;
}


export interface MilestoneRowProps {
  item: MilestoneConfig;
  currentStreak: number;
  daysUnitText: string;
  repairCtaText: string;
  isActionDisabled: boolean;
  unlockedIconColor: string;
  lockedIconColor: string;
  whiteIconColor: string;
  theme: ThemeType;
  language: string;
  translate: (key: string) => string;
  onAddMilestone: (milestone: MilestoneConfig) => void;
}

export const SUPPORTED_LANGS = new Set(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

export const normalizeLang = (lng?: string): string => {
  const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
  return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

export interface MantraRowProps {
  item: MantraItem;
  isActive: boolean;
  isDisabled: boolean;
  language: string;
  fallbackBadgeColor: string;
  activeLabel: string;
  selectLabel: string;
  styles: ReturnType<typeof useMantraStyles>;
  onSelect: (item: MantraItem) => void;
}


export const INDIC_LANGUAGES = new Set<SupportedLang>(['hi', 'mr', 'gu', 'bn', 'ta']);

export interface FontPair {
  regular: string;
  bold: string;
}