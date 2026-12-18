
export interface ProgressMonthCalendarProps {
    weekdayHeaders: string[];
    cells: (number | null)[];
    activeDaysSet: Set<number>;
    selectedDay: number;
    onSelectDay: (day: number) => void;
    styles: any;
}

export interface CalendarDayCellProps {
    day: number | null;
    isActive: boolean;
    isSelected: boolean;
    onSelectDay: (day: number) => void;
    styles: any;
}
