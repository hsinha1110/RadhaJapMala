
import type { ViewStyle } from 'react-native';
import type { BarItem } from '@/navigation/types';

export interface ProgressBarChartStyles {
    chartWrapper: ViewStyle;
}

export interface ProgressBarChartProps {
    data: BarItem[];
    styles: ProgressBarChartStyles;
    svgRegular: string;
    svgSemiBold: string;
    height?: number;
}
