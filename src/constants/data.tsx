import {
  BottomTabIconKey,
  BottomTabParamList,
  DrawerIconKey,
  DrawerMenuOption,
  DrawerParamList,
  NavConfig,
  PersistedJapState,
  QuickActionConfig,
  Slide,
  TabMenuItem,
} from '@/navigation/types';
import { Aartiyaan, BhaktiDiary, Home, Mantra, Settings } from '@/screens';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';

export const MALA_BEADS_COUNT = 108;
export const RUDRAKSHA_STORAGE_KEY = '@radha_naam_jap_rudraksha_v1';

export const slides: Slide[] = [
  {
    id: '1',
    emoji: '🪷',
    title: 'onboarding.title1',
    description: 'onboarding.description1',
  },
  {
    id: '2',
    emoji: '🙏',
    title: 'onboarding.title2',
    description: 'onboarding.description2',
  },
];

export const languages = [
  { id: 'hi', name: 'हिंदी' },
  { id: 'en', name: 'English' },
  { id: 'mr', name: 'मराठी' },
  { id: 'gu', name: 'ગુજરાતી' },
  { id: 'ta', name: 'தமிழ்' },
  { id: 'bn', name: 'বাংলা' },
];

export const NAV_ITEMS = [
  {
    routeName: 'Home',
    label: 'होम',
    labelKey: 'drawer.home',
    fallbackLabel: 'होम',
    icon: 'home',
  },
  {
    routeName: 'Settings',
    label: 'सेटिंग्स',
    labelKey: 'drawer.settings',
    fallbackLabel: 'सेटिंग्स',
    icon: 'settings',
  },
] satisfies ReadonlyArray<NavConfig>;
export const QUICK_ACTIONS = [
  {
    id: 'jap_counter',
    routeName: 'JapCounter',
    iconKey: 'japCounter',
    labelKey: 'home.japCounter',
    fallbackKey: 'shortcuts.japCounter',
    defaultLabel: 'जप काउंटर',
    defaultEnLabel: 'Jap Counter',
    isFullWidth: false,
  },
  {
    id: 'mala_mode',
    routeName: 'MalaMode',
    iconKey: 'malaMode',
    labelKey: 'home.malaMode',
    fallbackKey: 'japCounter.malaMode',
    defaultLabel: 'माला मोड',
    defaultEnLabel: 'Mala Mode',
    isFullWidth: false,
  },
  {
    id: 'mantra',
    routeName: 'Mantra',
    iconKey: 'mantra',
    labelKey: 'home.mantra',
    fallbackKey: 'shortcuts.mantras',
    defaultLabel: 'मंत्र',
    defaultEnLabel: 'Mantras',
    isFullWidth: false,
  },
  {
    id: 'aarti',
    routeName: 'Aarti',
    iconKey: 'aarti',
    labelKey: 'home.aarti',
    fallbackKey: 'shortcuts.aartis',
    defaultLabel: 'आरतियाँ',
    defaultEnLabel: 'Aartis',
    isFullWidth: false,
  },
  {
    id: 'bhakti_diary',
    routeName: 'BhaktiDiary',
    iconKey: 'bhaktiDiary',
    labelKey: 'home.bhaktiDiary',
    fallbackKey: 'shortcuts.bhaktiDiary',
    defaultLabel: 'भक्ति डायरी',
    defaultEnLabel: 'Bhakti Diary',
    isFullWidth: true,
  },
] as const;
export const DRAWER_ICON_PATHS: Record<DrawerIconKey, string[]> = {
  home: [
    'M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z',
    'm12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z',
  ],
  mantras: [
    'M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 .826.745A10.207 10.207 0 0 1 6 18.75c1.996 0 3.826.573 5.374 1.563a.75.75 0 0 0 1.126-.65V5.25a.75.75 0 0 0-.5-.717Z',
    'M13.5 5.25v14.413a.75.75 0 0 0 1.126.65A10.175 10.175 0 0 1 20 18.75c.996 0 1.958.143 2.865.41a.75.75 0 0 0 .96-.72V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 19.075 3a9.707 9.707 0 0 0-5.25 1.533.75.75 0 0 0-.325.717Z',
  ],
  aartis: [
    'M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.3-.657a.75.75 0 0 0 .55-.721V6.968l-8.25 2.357v9.128a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.3-.657a.75.75 0 0 0 .55-.721V5.25a.75.75 0 0 1 .548-.721l9.75-2.786a.75.75 0 0 1 .451-.092Z',
  ],
  settings: [
    'M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.498 7.498 0 0 0-.897.518c-.166.107-.33.1-.445.038l-.994-.535a1.875 1.875 0 0 0-2.282.422l-.815.968a1.875 1.875 0 0 0-.227 2.292l.582.966c.06.1.064.263-.014.43a7.534 7.534 0 0 0-.318 1.003c-.043.186-.162.307-.28.343l-1.08.327A1.875 1.875 0 0 0 1.5 13.53v1.266c0 .89.622 1.66 1.493 1.832l1.097.216c.12.024.248.133.306.313.112.351.25.69.413 1.015.083.165.087.326.028.426l-.565.976a1.875 1.875 0 0 0 .255 2.288l.832.953a1.875 1.875 0 0 0 2.287.397l.98-.56c.113-.065.276-.058.445.046.298.184.613.347.94.487.177.076.278.212.302.332l.203 1.099c.165.893.944 1.539 1.854 1.539h1.27c.91 0 1.689-.646 1.854-1.539l.203-1.099c.024-.12.125-.256.302-.332.327-.14.642-.303.94-.487.169-.104.332-.111.445-.046l.98.56a1.875 1.875 0 0 0 2.287-.397l.832-.953a1.875 1.875 0 0 0 .255-2.288l-.565-.976c-.059-.1-.055-.261.028-.426.163-.325.301-.664.413-1.015.058-.18.186-.289.306-.313l1.097-.216A1.875 1.875 0 0 0 22.5 14.796V13.53a1.875 1.875 0 0 0-1.397-1.812l-1.08-.327c-.118-.036-.237-.157-.28-.343a7.534 7.534 0 0 0-.318-1.003c-.078-.167-.074-.33-.014-.43l.582-.966a1.875 1.875 0 0 0-.227-2.292l-.815-.968a1.875 1.875 0 0 0-2.282-.422l-.994.535c-.115.062-.279.069-.445-.038a7.498 7.498 0 0 0-.897-.518c-.182-.088-.277-.228-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.266ZM12 15.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  ],
  about: [
    'M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 0 1 .67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 1 1-.671-1.34l.041-.022ZM12 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z',
  ],
};

export const DRAWER_MENU_OPTIONS: ReadonlyArray<DrawerMenuOption> = [
  {
    key: 'home',
    routeName: 'Home',
    labelKey: 'drawer.home',
    fallbackLabel: 'होम',
  },
  {
    key: 'mantras',
    routeName: 'Mantras',
    labelKey: 'drawer.mantras',
    fallbackLabel: 'मंत्र',
  },
  {
    key: 'aartis',
    routeName: 'Aartis',
    labelKey: 'drawer.aartis',
    fallbackLabel: 'आरतियाँ',
  },
  {
    key: 'settings',
    routeName: 'Settings',
    labelKey: 'drawer.settings',
    fallbackLabel: 'सेटिंग्स',
  },
  {
    key: 'about',
    routeName: 'AboutUs',
    labelKey: 'drawer.about',
    fallbackLabel: 'ऐप के बारे में',
  },
];

export const TAB_SHORTCUT_MAP: Record<string, 'HomeTab' | 'MantrasTab' | 'AartisTab'> = {
  Home: 'HomeTab',
  Mantras: 'MantrasTab',
  Aartis: 'AartisTab',
};

export const Drawer = createDrawerNavigator<DrawerParamList>();

export const TAB_ICON_PATHS: Record<BottomTabIconKey, string[]> = {
  home: [
    'M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z',
    'm12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z',
  ],
  mantras: [
    'M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 .826.745A10.207 10.207 0 0 1 6 18.75c1.996 0 3.826.573 5.374 1.563a.75.75 0 0 0 1.126-.65V5.25a.75.75 0 0 0-.5-.717Z',
    'M13.5 5.25v14.413a.75.75 0 0 0 1.126.65A10.175 10.175 0 0 1 20 18.75c.996 0 1.958.143 2.865.41a.75.75 0 0 0 .96-.72V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 19.075 3a9.707 9.707 0 0 0-5.25 1.533.75.75 0 0 0-.325.717Z',
  ],
  aartis: [
    'M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.3-.657a.75.75 0 0 0 .55-.721V6.968l-8.25 2.357v9.128a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.3-.657a.75.75 0 0 0 .55-.721V5.25a.75.75 0 0 1 .548-.721l9.75-2.786a.75.75 0 0 1 .451-.092Z',
  ],
  diary: [
    'M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z',
  ],
  settings: [
    'M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.498 7.498 0 0 0-.897.518c-.166.107-.33.1-.445.038l-.994-.535a1.875 1.875 0 0 0-2.282.422l-.815.968a1.875 1.875 0 0 0-.227 2.292l.582.966c.06.1.064.263-.014.43a7.534 7.534 0 0 0-.318 1.003c-.043.186-.162.307-.28.343l-1.08.327A1.875 1.875 0 0 0 1.5 13.53v1.266c0 .89.622 1.66 1.493 1.832l1.097.216c.12.024.248.133.306.313.112.351.25.69.413 1.015.083.165.087.326.028.426l-.565.976a1.875 1.875 0 0 0 .255 2.288l.832.953a1.875 1.875 0 0 0 2.287.397l.98-.56c.113-.065.276-.058.445.046.298.184.613.347.94.487.177.076.278.212.302.332l.203 1.099c.165.893.944 1.539 1.854 1.539h1.27c.91 0 1.689-.646 1.854-1.539l.203-1.099c.024-.12.125-.256.302-.332.327-.14.642-.303.94-.487.169-.104.332-.111.445-.046l.98.56a1.875 1.875 0 0 0 2.287-.397l.832-.953a1.875 1.875 0 0 0 .255-2.288l-.565-.976c-.059-.1-.055-.261.028-.426.163-.325.301-.664.413-1.015.058-.18.186-.289.306-.313l1.097-.216A1.875 1.875 0 0 0 22.5 14.796V13.53a1.875 1.875 0 0 0-1.397-1.812l-1.08-.327c-.118-.036-.237-.157-.28-.343a7.534 7.534 0 0 0-.318-1.003c-.078-.167-.074-.33-.014-.43l.582-.966a1.875 1.875 0 0 0-.227-2.292l-.815-.968a1.875 1.875 0 0 0-2.282-.422l-.994.535c-.115.062-.279.069-.445-.038a7.498 7.498 0 0 0-.897-.518c-.182-.088-.277-.228-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.266ZM12 15.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  ],
};

export const TAB_ITEMS: ReadonlyArray<TabMenuItem> = [
  {
    name: 'HomeTab',
    icon: 'home',
    labelKey: 'tabs.home',
    fallbackLabel: 'होम',
    component: Home,
  },
  {
    name: 'MantrasTab',
    icon: 'mantras',
    labelKey: 'tabs.mantras',
    fallbackLabel: 'मंत्र',
    component: Mantra,
  },
  {
    name: 'AartisTab',
    icon: 'aartis',
    labelKey: 'tabs.aartis',
    fallbackLabel: 'आरतियाँ',
    component: Aartiyaan,
  },
  {
    name: 'DiaryTab',
    icon: 'diary',
    labelKey: 'tabs.diary',
    fallbackLabel: 'भक्ति डायरी',
    component: BhaktiDiary,
  },
  {
    name: 'SettingsTab',
    icon: 'settings',
    labelKey: 'tabs.settings',
    fallbackLabel: 'सेटिंग्स',
    component: Settings,
  },
];

export const Tab = createBottomTabNavigator<BottomTabParamList>();

export const LOCALE_MAP: Record<string, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
  bn: 'bn-IN',
};

export const BOTTOM_TAB_ROUTES = new Set([
  'HomeTab',
  'MantrasTab',
  'AartisTab',
  'DiaryTab',
  'SettingsTab',
]);

export const ROUTE_ALIAS_MAP: Record<string, string> = {
  JapaCounter: 'JapCounter',
  MantraList: 'MantrasTab',
  AartiList: 'AartisTab',
  BhaktiDiary: 'DiaryTab',
};


export const MALA_TARGET = 108;
export const TOTAL_BEADS = 108;
export const STORAGE_KEY = '@radhanaamjap/jap_counter_v1';

export const DEFAULT_STATE: PersistedJapState = {
  mode: 'manual',
  count: 0,
  targetCount: MALA_TARGET,
  completedRounds: 0,
  totalMalas: 0,
  soundEnabled: true,
  vibrationEnabled: false,
};

export const FLOATING_X_OFFSETS = [-36, -18, 0, 18, 36, -26, 26];

export const VIBRANT_NAAM_COLORS = [
  '#D97706', // Amber Gold
  '#E11D48', // Crimson Rose
  '#7C3AED', // Royal Violet
  '#059669', // Emerald Green
  '#2563EB', // Royal Blue
  '#DB2777', // Magenta Pink
  '#EA580C', // Saffron Orange
  '#0891B2', // Peacock Cyan
  '#9333EA', // Deep Purple
  '#C026D3', // Fuchsia
];
export interface StoredRudrakshaState {
  count: number;
  completedMalas: number;
  totalJap: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export const DEFAULT_RUDRAKSHA_STATE: StoredRudrakshaState = {
  count: 0,
  completedMalas: 0,
  totalJap: 0,
  soundEnabled: false,
  vibrationEnabled: true,
};