
import type {
    StyleProp,
    TextStyle,
    ViewStyle,
} from 'react-native';

import type { AppColors } from '@/styles/colors';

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
    readonly count: number;
    readonly tapHint: string;
    readonly belowLabel: string;
    readonly palette: AppColors;
    readonly styles: RudrakshaRingStyles;
    readonly onTap: () => void;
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
