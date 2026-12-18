import { BarItem } from "@/navigation/types";

export interface ProgressBarChartProps {
    data: BarItem[];
    styles: any;
    svgRegular: string;
    svgSemiBold: string;
    height?: number;
}