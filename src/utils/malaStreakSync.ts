
import AsyncStorage from '@react-native-async-storage/async-storage';

import { MALA_BEADS_COUNT } from '@/constants/data';

import {
    loadMalaProgress,
    saveMalaProgress,
} from '@/utils/malaStorage';

export const SOUND_VIBRATION_SETTINGS_KEY =
    '@radha_naam_jap_sound_vibration_v2';

export const GOAL_STORAGE_KEY =
    '@radha_naam_jap_daily_goal_v1';

/**
 * Get local date key: YYYY-MM-DD
 */
export const getTodayDateKey = (
    date: Date = new Date(),
): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

/**
 * Get yesterday's local date key.
 */
const getYesterdayDateKey = (
    date: Date = new Date(),
): string => {
    const yesterday = new Date(date);
    yesterday.setDate(yesterday.getDate() - 1);

    return getTodayDateKey(yesterday);
};

/**
 * Safely load saved daily jap goal.
 */
export const loadSavedDailyGoal = async (): Promise<number> => {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);

        if (raw === null || raw.trim() === '') {
            return MALA_BEADS_COUNT;
        }

        const parsed = Number(raw);

        if (
            !Number.isFinite(parsed) ||
            !Number.isInteger(parsed) ||
            parsed <= 0
        ) {
            return MALA_BEADS_COUNT;
        }

        return parsed;
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to load daily jap goal:', error);
        }

        return MALA_BEADS_COUNT;
    }
};

/**
 * Synchronize Mala progress and streak with today's activity.
 *
 * Streak rules:
 * - Already active today: do not increment.
 * - Last activity yesterday: increment by one.
 * - Last activity before yesterday: restart at one.
 * - No activity: preserve existing streak.
 */
export const syncMalaStreakWithActivity = async (
    nextCount: number,
    nextCompletedMalas: number,
    nextTotalJap: number,
    hasActivity: boolean,
    dailyGoal?: number,
): Promise<void> => {
    try {
        const stored = await loadMalaProgress();

        const savedGoal = await loadSavedDailyGoal();

        const resolvedGoal =
            typeof dailyGoal === 'number' &&
                Number.isFinite(dailyGoal) &&
                Number.isInteger(dailyGoal) &&
                dailyGoal > 0
                ? dailyGoal
                : savedGoal > 0
                    ? savedGoal
                    : stored.targetCount > 0
                        ? stored.targetCount
                        : MALA_BEADS_COUNT;

        const todayKey = getTodayDateKey();
        const yesterdayKey = getYesterdayDateKey();

        const previousStreak = Math.max(
            0,
            stored.streakDays ?? 0,
        );

        const previousBest = Math.max(
            previousStreak,
            stored.bestStreakDays ?? 0,
        );

        const previousDate = stored.lastJapDate ?? '';

        let nextStreak = previousStreak;
        let nextLastDate = previousDate;

        if (hasActivity) {
            if (previousDate === todayKey) {
                // Activity already recorded today.
                nextStreak = Math.max(1, previousStreak);
            } else if (previousDate === yesterdayKey) {
                // Consecutive activity.
                nextStreak = previousStreak + 1;
                nextLastDate = todayKey;
            } else {
                // First activity or broken streak.
                nextStreak = 1;
                nextLastDate = todayKey;
            }
        }

        const nextBest = Math.max(
            previousBest,
            nextStreak,
        );

        /**
         * Keep the existing storage model:
         * completedRounds and totalMalas are supported fields.
         *
         * nextTotalJap is retained in the function signature
         * for compatibility with existing callers. The current
         * MalaProgressData model does not contain a totalJap field.
         */
        void nextTotalJap;

        await saveMalaProgress({
            count: Math.max(0, Math.floor(nextCount)),
            targetCount: resolvedGoal,
            completedRounds: Math.max(
                0,
                Math.floor(nextCompletedMalas),
            ),
            totalMalas: Math.max(
                0,
                Math.floor(nextCompletedMalas),
            ),
            streakDays: nextStreak,
            bestStreakDays: nextBest,
            lastJapDate: nextLastDate,
            streakBroken: hasActivity
                ? false
                : Boolean(stored.streakBroken),
        });
    } catch (error) {
        if (__DEV__) {
            console.warn(
                'Unable to synchronize Mala streak:',
                error,
            );
        }
    }
};
