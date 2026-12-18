import { ThemeType } from "@/styles/colors";

export type HomeQuickActionIconKey =
    | 'jap'
    | 'japCounter'
    | 'mala'
    | 'malaMode'
    | 'mantra'
    | 'aarti'
    | 'diary'
    | 'bhaktiDiary';

export interface HomeQuickActionIconProps {
    name: HomeQuickActionIconKey;
    theme?: ThemeType;
    color?: string;
    size?: number;
}

export interface JapDot {
    readonly x: number;
    readonly y: number;
}
