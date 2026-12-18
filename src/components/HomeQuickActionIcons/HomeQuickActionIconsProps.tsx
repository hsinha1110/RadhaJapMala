import { ThemeType } from '@/styles/colors';

export type HomeQuickActionIconKey =
    | 'jap'
    | 'japCounter'
    | 'mala'
    | 'malaMode'
    | 'mantra'
    | 'aarti'
    | 'diary'
    | 'bhaktiDiary';

export type CanonicalQuickActionIconKey =
    | 'jap'
    | 'mala'
    | 'mantra'
    | 'aarti'
    | 'diary';

export interface HomeQuickActionIconProps {
    readonly name: HomeQuickActionIconKey;
    readonly theme?: ThemeType;
    readonly color?: string;
    readonly size?: number;
}

export interface JapDot {
    readonly x: number;
    readonly y: number;
}