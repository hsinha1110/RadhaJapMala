import React, { memo, useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { commonColors } from '@/styles/colors';
import { ProgressBarChartProps } from './ProgressStatIconProps';

const CHART_WIDTH = 320;
const LABEL_AREA_HEIGHT = 24;
const TOP_PADDING = 24;

const ProgressBarChart: React.FC<ProgressBarChartProps> = ({
    data,
    styles,
    svgRegular,
    svgSemiBold,
    height = 210,
}) => {
    const layout = useMemo(() => {
        const maxVal = Math.max(...data.map(d => d.value), 1);
        const plotBottom = height - LABEL_AREA_HEIGHT;
        const plotHeight = Math.max(plotBottom - TOP_PADDING, 40);
        const count = Math.max(data.length, 1);
        const barWidth = count <= 4 ? 46 : 28;
        const gap = Math.max((CHART_WIDTH - count * barWidth) / (count + 1), 6);

        return { maxVal, plotBottom, plotHeight, barWidth, gap };
    }, [data, height]);

    return (
        <View style={styles.chartWrapper}>
            <Svg width="100%" height={height} viewBox={`0 0 ${CHART_WIDTH} ${height}`}>
                {data.map((item, idx) => {
                    const safeVal = Math.max(0, Number(item.value) || 0);
                    const hasValue = safeVal > 0;
                    const barHeight = hasValue
                        ? Math.max(
                            Math.round((safeVal / layout.maxVal) * layout.plotHeight),
                            14,
                        )
                        : 3;
                    const y = layout.plotBottom - barHeight;
                    const x = layout.gap + idx * (layout.barWidth + layout.gap);
                    const centerX = x + layout.barWidth / 2;

                    return (
                        <React.Fragment key={`${item.label}-${idx}`}>
                            <SvgText
                                x={centerX}
                                y={Math.max(y - 6, 14)}
                                fontSize="12"
                                fontFamily={svgSemiBold}
                                fill={
                                    hasValue
                                        ? commonColors.textPrimary
                                        : commonColors.lightPurpleTextSecondary
                                }
                                textAnchor="middle"
                                fontWeight="700"
                            >
                                {safeVal.toLocaleString()}
                            </SvgText>
                            <Rect
                                x={x}
                                y={y}
                                width={layout.barWidth}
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
                                fontSize="11.5"
                                fontFamily={svgRegular}
                                fill={commonColors.lightPurpleTextSecondary}
                                textAnchor="middle"
                                fontWeight="600"
                            >
                                {item.label}
                            </SvgText>
                        </React.Fragment>
                    );
                })}
            </Svg>
        </View>
    );
};

ProgressBarChart.displayName = 'ProgressBarChart';

export default memo(ProgressBarChart);