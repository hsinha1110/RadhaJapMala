import { StyleProp, TextStyle, ViewStyle } from "react-native";

export interface MalaStatsRowStyles {
    readonly statsRow: StyleProp<ViewStyle>;
    readonly statCard: StyleProp<ViewStyle>;
    readonly statValue: StyleProp<TextStyle>;
    readonly statLabel: StyleProp<TextStyle>;
}

export interface MalaStatsRowProps {
    completedMalas: number;
    totalJap: number;
    completedMalasLabel: string;
    totalJapLabel: string;
    styles: MalaStatsRowStyles;
}
