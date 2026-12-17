import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';
import { commonColors } from '@/styles/colors';
import { BarItem, ProgressIconName } from '@/navigation/types';

const HERO_STAT_PATHS: Record<ProgressIconName, string[]> = {
    malas: [
        'M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z',
    ],
    goal: [
        'M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5',
    ],
    streak: [
        'M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z',
        'M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z',
    ],
    bestDay: [
        'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228m5.99-2.292a48.667 48.667 0 0 0-7.5 0m7.5 0c.982.143 1.954.317 2.916.52A6.003 6.003 0 0 1 16.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a48.497 48.497 0 0 1-2.778 2.292m-5.99 0a48.497 48.497 0 0 0 2.778 2.292',
    ],
    totalJap: [
        'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z',
    ],
    dailyAvg: [
        'M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h16.5M3.75 3h16.5m0 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605',
    ],
    totalDays: [
        'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
    ],
    activeDays: [
        'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    ],
};

export const ProgressStatIcon: React.FC<{
    name: ProgressIconName;
    size?: number;
    color?: string;
}> = ({ name, size = 20, color = commonColors.secondary }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {HERO_STAT_PATHS[name].map((d, idx) => (
            <Path
                key={`${name}-${idx}`}
                d={d}
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        ))}
    </Svg>
);

export const ProgressBarChart: React.FC<{
    data: BarItem[];
    styles: any;
    svgRegular: string;
    svgSemiBold: string;
    height?: number;
}> = ({ data, styles, svgRegular, svgSemiBold, height = 210 }) => {
    const maxVal = Math.max(...data.map(d => d.value), 1);
    const chartWidth = 320;
    const labelAreaHeight = 24;
    const topPadding = 24;
    const plotBottom = height - labelAreaHeight;
    const plotHeight = Math.max(plotBottom - topPadding, 40);

    const count = Math.max(data.length, 1);
    const barWidth = count <= 4 ? 46 : 28;
    const gap = Math.max((chartWidth - count * barWidth) / (count + 1), 6);

    return (
        <View style={styles.chartWrapper}>
            <Svg width="100%" height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
                {data.map((item, idx) => {
                    const safeVal = Math.max(0, Number(item.value) || 0);
                    const hasValue = safeVal > 0;
                    const barHeight = hasValue
                        ? Math.max(Math.round((safeVal / maxVal) * plotHeight), 14)
                        : 3;
                    const y = plotBottom - barHeight;
                    const x = gap + idx * (barWidth + gap);
                    const centerX = x + barWidth / 2;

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
                                width={barWidth}
                                height={barHeight}
                                rx={8}
                                ry={8}
                                fill={
                                    hasValue ? commonColors.secondary : commonColors.sankalpTrack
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

export const ProgressStatGrid: React.FC<{
    items: { icon: ProgressIconName; value: string | number; label: string }[];
    styles: any;
}> = ({ items, styles }) => {
    const {
        fontSize: _fs,
        lineHeight: _lh,
        ...iconBoxStyle
    } = (styles.statIcon || {}) as Record<string, unknown>;

    return (
        <View style={styles.grid}>
            {items.map((item, idx) => (
                <View key={`${item.icon}-${idx}`} style={styles.statCard}>
                    <View style={iconBoxStyle as any}>
                        <ProgressStatIcon
                            name={item.icon}
                            size={20}
                            color={commonColors.secondary}
                        />
                    </View>
                    <View style={styles.statTextWrap}>
                        <Text style={styles.statValue} numberOfLines={1}>
                            {item.value}
                        </Text>
                        <Text style={styles.statLabel} numberOfLines={1}>
                            {item.label}
                        </Text>
                    </View>
                </View>
            ))}
        </View>
    );
};

export const ProgressMonthCalendar: React.FC<{
    weekdayHeaders: string[];
    cells: (number | null)[];
    activeDaysSet: Set<number>;
    selectedDay: number;
    onSelectDay: (day: number) => void;
    styles: any;
}> = ({
    weekdayHeaders,
    cells,
    activeDaysSet,
    selectedDay,
    onSelectDay,
    styles,
}) => (
        <View style={styles.mainCard}>
            <View style={styles.weekRow}>
                {weekdayHeaders.map((day, idx) => (
                    <Text key={`${day}-${idx}`} style={styles.weekDayText}>
                        {day}
                    </Text>
                ))}
            </View>
            <View style={styles.calendarGrid}>
                {cells.map((day, idx) => {
                    const isActive = day ? activeDaysSet.has(day) : false;
                    const isSelected = day === selectedDay;
                    return (
                        <View key={idx} style={styles.dayCell}>
                            {day !== null && (
                                <TouchableOpacity
                                    activeOpacity={0.75}
                                    onPress={() => onSelectDay(day)}
                                    style={[
                                        styles.dayCircle,
                                        isActive && styles.dayCircleActive,
                                        isSelected && styles.dayCircleSelected,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.dayText,
                                            isActive && styles.dayTextActive,
                                            isSelected && styles.dayTextSelected,
                                        ]}
                                    >
                                        {day}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                })}
            </View>
        </View>
    );