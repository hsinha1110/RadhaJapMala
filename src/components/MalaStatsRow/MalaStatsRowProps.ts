
import type {
    StyleProp,
    TextStyle,
    ViewStyle,
} from 'react-native';

export interface MalaStatsRowStyles {
    readonly statsRow: StyleProp<ViewStyle>;
    readonly statCard: StyleProp<ViewStyle>;
    readonly statValue: StyleProp<TextStyle>;
    readonly statLabel: StyleProp<TextStyle>;
}

export interface MalaStatsRowProps {
    readonly completedMalas: number;
    readonly totalJap: number;
    readonly completedMalasLabel: string;
    readonly totalJapLabel: string;
    readonly styles: MalaStatsRowStyles;
}
