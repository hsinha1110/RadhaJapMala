import type { TabMenuItem } from '@/navigation/types';

import Home from '@/screens/main/Home/Home';
import Mantra from '@/screens/main/Mantra/Mantra';
import Aartiyaan from '@/screens/main/Aartiyaan/Aartiyaan';
import BhaktiDiary from '@/screens/main/BhaktiDiary/BhaktiDiary';
import Settings from '@/screens/main/Settings/Settings';

export const TAB_ITEMS = [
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
] as const satisfies ReadonlyArray<TabMenuItem>;