import React, { memo, useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { CalendarDayCellProps, ProgressMonthCalendarProps } from '@/components/ProgressMonthCalendar/ProgressMonthCalendarProps';

const CalendarDayCell = memo<CalendarDayCellProps>(
    ({ day, isActive, isSelected, onSelectDay, styles }) => {
        const handlePress = useCallback(() => {
            if (day !== null) {
                onSelectDay(day);
            }
        }, [day, onSelectDay]);

        return (
            <View style={styles.dayCell}>
                {day !== null && (
                    <TouchableOpacity
                        activeOpacity={0.75}
                        onPress={handlePress}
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
    },
);

CalendarDayCell.displayName = 'CalendarDayCell';

const ProgressMonthCalendar: React.FC<ProgressMonthCalendarProps> = ({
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
            {cells.map((day, idx) => (
                <CalendarDayCell
                    key={day !== null ? `day-${day}` : `empty-${idx}`}
                    day={day}
                    isActive={day !== null ? activeDaysSet.has(day) : false}
                    isSelected={day === selectedDay}
                    onSelectDay={onSelectDay}
                    styles={styles}
                />
            ))}
        </View>
    </View>
);

ProgressMonthCalendar.displayName = 'ProgressMonthCalendar';

export default memo(ProgressMonthCalendar);