
import type { ViewStyle, TextStyle } from 'react-native';

export interface ProgressMonthCalendarStyles {
    mainCard: ViewStyle;
    weekRow: ViewStyle;
    weekDayText: TextStyle;
    calendarGrid: ViewStyle;
    dayCell: ViewStyle;
    dayCircle: ViewStyle;
    dayCircleActive: ViewStyle;
    dayCircleSelected: ViewStyle;
    dayText: TextStyle;
    dayTextActive: TextStyle;
    dayTextSelected: TextStyle;
}

export interface ProgressMonthCalendarProps {
    weekdayHeaders: string[];
    cells: (number | null)[];
    activeDaysSet: Set<number>;
    selectedDay: number;
    onSelectDay: (day: number) => void;
    styles: ProgressMonthCalendarStyles;
}

export interface CalendarDayCellProps {
    day: number | null;
    isActive: boolean;
    isSelected: boolean;
    onSelectDay: (day: number) => void;
    styles: ProgressMonthCalendarStyles;
}
