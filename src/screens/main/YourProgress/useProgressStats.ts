import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DailyRecord {
    count: number;
    slots?: { morning: number; afternoon: number; evening: number; night: number };
}

// Map format: { '2026-12-17': { count: 108, slots: { ... } } }
export type HistoryMap = Record<string, DailyRecord>;

const toDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export function useProgressStats(selectedDate: Date) {
    const [historyMap, setHistoryMap] = useState<HistoryMap>({});
    const [dailyGoal, setDailyGoal] = useState<number>(1080);

    const loadStats = useCallback(async () => {
        try {
            // Apne app ke actual AsyncStorage keys yahan match kar lena:
            const [historyRaw, goalRaw, currentCountRaw] = await Promise.all([
                AsyncStorage.getItem('@radha_jap_mala:daily_history'),
                AsyncStorage.getItem('@radha_jap_mala:daily_goal'),
                AsyncStorage.getItem('@radha_jap_mala:current_count'),
            ]);

            const parsedMap: HistoryMap = historyRaw ? JSON.parse(historyRaw) : {};

            // Aaj ka live count agar alag key mein save ho raha hai toh merge kar lo
            const todayKey = toDateKey(new Date());
            const liveTodayCount = Number(currentCountRaw || 0);
            if (liveTodayCount > 0) {
                parsedMap[todayKey] = {
                    count: Math.max(parsedMap[todayKey]?.count || 0, liveTodayCount),
                    slots: parsedMap[todayKey]?.slots,
                };
            }

            setHistoryMap(parsedMap);
            if (goalRaw && Number(goalRaw) > 0) {
                setDailyGoal(Number(goalRaw));
            }
        } catch (e) {
            console.warn('Failed to load progress stats:', e);
        }
    }, []);

    useEffect(() => {
        loadStats();
    }, [loadStats, selectedDate]);

    // 1. Daily stats for selectedDate
    const selectedKey = toDateKey(selectedDate);
    const dayRecord = historyMap[selectedKey] || { count: 0 };
    const dailyTotal = dayRecord.count;
    const dailyMalas = Math.floor(dailyTotal / 108);

    const dailyBars = [
        { label: 'सुबह', value: dayRecord.slots?.morning ?? Math.round(dailyTotal * 0.25) },
        { label: 'दोप', value: dayRecord.slots?.afternoon ?? Math.round(dailyTotal * 0.15) },
        { label: 'शाम', value: dayRecord.slots?.evening ?? Math.round(dailyTotal * 0.35) },
        { label: 'रात', value: dayRecord.slots?.night ?? Math.round(dailyTotal * 0.25) },
    ];

    // 2. Streak calculation (selectedDate ya aaj se peeche kitne lagatar din count > 0 hai)
    const computeStreak = () => {
        let streak = 0;
        const cursor = new Date(selectedDate);
        while (true) {
            const key = toDateKey(cursor);
            if ((historyMap[key]?.count || 0) > 0) {
                streak += 1;
                cursor.setDate(cursor.getDate() - 1);
            } else {
                break;
            }
        }
        return streak;
    };

    // Best day count across all history
    const bestDayCount = Object.values(historyMap).reduce(
        (max, item) => Math.max(max, item.count || 0),
        0
    );

    // 3. Weekly stats (Mon - Sun of selectedDate's week)
    const getWeekBars = () => {
        const dayOfWeek = selectedDate.getDay(); // 0=Sun, 1=Mon...
        const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(selectedDate);
        monday.setDate(selectedDate.getDate() + diffToMonday);

        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        return labels.map((label, idx) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + idx);
            const val = historyMap[toDateKey(d)]?.count || 0;
            return { label, value: val };
        });
    };

    const weeklyBars = getWeekBars();
    const weeklyTotal = weeklyBars.reduce((sum, b) => sum + b.value, 0);

    // 4. Monthly stats
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let monthlyTotal = 0;
    let activeDaysCount = 0;
    const activeDaysSet = new Set<number>();

    for (let day = 1; day <= daysInMonth; day++) {
        const key = toDateKey(new Date(year, month, day));
        const count = historyMap[key]?.count || 0;
        if (count > 0) {
            monthlyTotal += count;
            activeDaysCount += 1;
            activeDaysSet.add(day);
        }
    }

    const monthlyAvg = activeDaysCount > 0 ? Math.round(monthlyTotal / activeDaysCount) : 0;

    return {
        reload: loadStats,
        dailyTotal,
        dailyMalas,
        dailyGoal,
        streak: computeStreak(),
        bestDayCount,
        dailyBars,
        weeklyBars,
        weeklyTotal,
        monthlyTotal,
        monthlyAvg,
        daysInMonth,
        activeDaysCount,
        activeDaysSet,
    };
}