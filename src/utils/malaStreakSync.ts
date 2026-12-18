import AsyncStorage from '@react-native-async-storage/async-storage';
import { MALA_BEADS_COUNT } from '@/constants/data';
import { StreakAwareProgress } from '@/navigation/types';
import { loadMalaProgress, saveMalaProgress } from '@/utils/malaStorage';

export const SOUND_VIBRATION_SETTINGS_KEY = '@radha_naam_jap_sound_vibration_v2';
export const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';

export const getTodayDateKey = (date = new Date()): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const loadSavedDailyGoal = async (): Promise<number> => {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);
        if (!raw) return MALA_BEADS_COUNT;
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0
            ? Math.floor(parsed)
            : MALA_BEADS_COUNT;
    } catch {
        return MALA_BEADS_COUNT;
    }
};

export const syncMalaStreakWithActivity = async (
    nextCount: number,
    nextCompletedMalas: number,
    nextTotalJap: number,
    hasActivity: boolean,
    dailyGoal?: number,
): Promise<void> => {
    try {
        const stored = (await loadMalaProgress()) as StreakAwareProgress;
        const resolvedGoal =
            typeof dailyGoal === 'number' && dailyGoal > 0
                ? dailyGoal
                : stored.targetCount > 0
                    ? stored.targetCount
                    : MALA_BEADS_COUNT;

        const todayKey = getTodayDateKey();
        const prevStreak = stored.streakDays ?? 0;
        const prevBest = stored.bestStreakDays ?? prevStreak;

        let nextStreak = prevStreak;
        let nextLastDate = stored.lastJapDate ?? todayKey;

        if (hasActivity) {
            if (stored.lastJapDate === todayKey) {
                nextStreak = Math.max(prevStreak, 1);
            } else {
                nextStreak = prevStreak + 1;
                nextLastDate = todayKey;
            }
        }

        await saveMalaProgress({
            ...stored,
            count: nextCount,
            targetCount: resolvedGoal,
            completedMalas: nextCompletedMalas,
            totalMalas: nextCompletedMalas,
            totalJap: nextTotalJap,
            streakDays: nextStreak,
            bestStreakDays: Math.max(prevBest, nextStreak),
            lastJapDate: nextLastDate,
            updatedAt: Date.now(),
        } as StreakAwareProgress);
    } catch {
        // Ignore streak persistence errors
    }
};