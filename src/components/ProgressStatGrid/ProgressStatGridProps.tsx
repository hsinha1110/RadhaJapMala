
import type { StyleProp, ViewStyle, TextStyle } from 'react-native';
import type { ProgressIconName } from '@/navigation/types';

export interface ProgressStatItem {
    readonly icon: ProgressIconName;
    readonly value: string | number;
    readonly label: string;
}

export interface ProgressStatGridStyles {
    readonly grid: StyleProp<ViewStyle>;
    readonly statCard: StyleProp<ViewStyle>;
    readonly statIconContainer: StyleProp<ViewStyle>;
    readonly statTextWrap: StyleProp<ViewStyle>;
    readonly statValue: StyleProp<TextStyle>;
    readonly statLabel: StyleProp<TextStyle>;
}

export interface ProgressStatGridProps {
    readonly items: ReadonlyArray<ProgressStatItem>;
    readonly styles: ProgressStatGridStyles;
}
