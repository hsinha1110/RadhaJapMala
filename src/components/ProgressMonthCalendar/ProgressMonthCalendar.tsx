
import { memo, useCallback } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import type {
    CalendarDayCellProps,
    ProgressMonthCalendarProps,
} from '@/components/ProgressMonthCalendar/ProgressMonthCalendarProps';

const CalendarDayCell = memo(
    ({
        day,
        isActive,
        isSelected,
        onSelectDay,
        styles,
    }: CalendarDayCellProps) => {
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
                        accessibilityRole="button"
                        accessibilityLabel={`Day ${day}`}
                        accessibilityState={{
                            selected: isSelected,
                        }}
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

const ProgressMonthCalendar = ({
    weekdayHeaders,
    cells,
    activeDaysSet,
    selectedDay,
    onSelectDay,
    styles,
}: ProgressMonthCalendarProps) => {
    return (
        <View style={styles.mainCard}>
            <View style={styles.weekRow}>
                {weekdayHeaders.map((day, index) => (
                    <Text
                        key={`${day}-${index}`}
                        style={styles.weekDayText}
                    >
                        {day}
                    </Text>
                ))}
            </View>

            <View style={styles.calendarGrid}>
                {cells.map((day, index) => (
                    <CalendarDayCell
                        key={
                            day !== null
                                ? `day-${day}`
                                : `empty-${index}`
                        }
                        day={day}
                        isActive={
                            day !== null && activeDaysSet.has(day)
                        }
                        isSelected={day === selectedDay}
                        onSelectDay={onSelectDay}
                        styles={styles}
                    />
                ))}
            </View>
        </View>
    );
};

ProgressMonthCalendar.displayName = 'ProgressMonthCalendar';

export default memo(ProgressMonthCalendar);
