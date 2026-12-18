
import { memo, useMemo } from 'react';
import { View } from 'react-native';
import Svg, {
    Rect,
    Text as SvgText,
} from 'react-native-svg';
import { commonColors } from '@/styles/colors';
import type { ProgressBarChartProps } from '@/components/ProgressBarChart/ProgressBarChartProps';

const CHART_WIDTH = 320;
const LABEL_AREA_HEIGHT = 24;
const TOP_PADDING = 24;

const ProgressBarChart = ({
    data,
    styles,
    svgRegular,
    svgSemiBold,
    height = 210,
}: ProgressBarChartProps) => {
    const chartData = useMemo(() => {
        const safeData = data.map(item => ({
            ...item,
            safeValue: Math.max(0, Number(item.value) || 0),
        }));

        const maxVal = Math.max(
            ...safeData.map(item => item.safeValue),
            1,
        );

        const plotBottom = height - LABEL_AREA_HEIGHT;
        const plotHeight = Math.max(
            plotBottom - TOP_PADDING,
            40,
        );

        const count = Math.max(safeData.length, 1);
        const barWidth = count <= 4 ? 46 : 28;

        const gap = Math.max(
            (CHART_WIDTH - count * barWidth) / (count + 1),
            6,
        );

        return {
            items: safeData,
            maxVal,
            plotBottom,
            plotHeight,
            barWidth,
            gap,
        };
    }, [data, height]);

    return (
        <View style={styles.chartWrapper}>
            <Svg
                width="100%"
                height={height}
                viewBox={`0 0 ${CHART_WIDTH} ${height}`}
            >
                {chartData.items.map((item, index) => {
                    const hasValue = item.safeValue > 0;

                    const barHeight = hasValue
                        ? Math.max(
                            Math.round(
                                (item.safeValue / chartData.maxVal) *
                                chartData.plotHeight,
                            ),
                            14,
                        )
                        : 3;

                    const x =
                        chartData.gap +
                        index * (chartData.barWidth + chartData.gap);

                    const y = chartData.plotBottom - barHeight;
                    const centerX = x + chartData.barWidth / 2;

                    return (
                        <Svg key={`${item.label}-${index}`}>
                            <SvgText
                                x={centerX}
                                y={Math.max(y - 6, 14)}
                                fontSize={12}
                                fontFamily={svgSemiBold}
                                fill={
                                    hasValue
                                        ? commonColors.textPrimary
                                        : commonColors.lightPurpleTextSecondary
                                }
                                textAnchor="middle"
                                fontWeight="700"
                            >
                                {item.safeValue.toLocaleString()}
                            </SvgText>

                            <Rect
                                x={x}
                                y={y}
                                width={chartData.barWidth}
                                height={barHeight}
                                rx={8}
                                ry={8}
                                fill={
                                    hasValue
                                        ? commonColors.secondary
                                        : commonColors.sankalpTrack
                                }
                            />

                            <SvgText
                                x={centerX}
                                y={height - 5}
                                fontSize={11.5}
                                fontFamily={svgRegular}
                                fill={commonColors.lightPurpleTextSecondary}
                                textAnchor="middle"
                                fontWeight="600"
                            >
                                {item.label}
                            </SvgText>
                        </Svg>
                    );
                })}
            </Svg>
        </View>
    );
};

ProgressBarChart.displayName = 'ProgressBarChart';

export default memo(ProgressBarChart);
