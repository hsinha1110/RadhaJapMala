import { AppColors } from "@/styles/colors";
import { StyleProp, TextStyle, ViewStyle } from "react-native";

export interface RudrakshaRingStyles {
    readonly ringSection: StyleProp<ViewStyle>;
    readonly ringButton: StyleProp<ViewStyle>;
    readonly svgOverflow: StyleProp<ViewStyle>;
    readonly centerOverlay: StyleProp<ViewStyle>;
    readonly countText: StyleProp<TextStyle>;
    readonly targetText: StyleProp<TextStyle>;
    readonly hintText: StyleProp<TextStyle>;
    readonly belowLabel: StyleProp<TextStyle>;
}

export interface RudrakshaRingProps {
    count: number;
    tapHint: string;
    belowLabel: string;
    palette: AppColors;
    styles: RudrakshaRingStyles;
    onTap: () => void;
}

export interface BeadCoord {
    readonly index: number;
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
    readonly isSumeru: boolean;
    readonly lineX1: number;
    readonly lineY1: number;
    readonly lineX2: number;
    readonly lineY2: number;
}
