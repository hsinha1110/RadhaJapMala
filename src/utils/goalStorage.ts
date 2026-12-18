
import AsyncStorage from '@react-native-async-storage/async-storage';

export const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';

export const DEFAULT_DAILY_JAP_GOAL = 108;

/**
 * Validate and normalize daily jap goal.
 */
const normalizeDailyJapGoal = (value: unknown): number => {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return DEFAULT_DAILY_JAP_GOAL;
    }

    const parsed = Number(value);

    if (
        !Number.isFinite(parsed) ||
        !Number.isInteger(parsed) ||
        parsed <= 0
    ) {
        return DEFAULT_DAILY_JAP_GOAL;
    }

    return parsed;
};

/**
 * Load daily jap goal from AsyncStorage.
 */
export const loadDailyJapGoal = async (): Promise<number> => {
    try {
        const rawValue = await AsyncStorage.getItem(GOAL_STORAGE_KEY);

        if (rawValue === null || rawValue.trim() === '') {
            return DEFAULT_DAILY_JAP_GOAL;
        }

        return normalizeDailyJapGoal(rawValue);
    } catch (error) {
        if (__DEV__) {
            console.warn('Failed to load daily jap goal:', error);
        }

        return DEFAULT_DAILY_JAP_GOAL;
    }
};

/**
 * Save daily jap goal.
 */
export const saveDailyJapGoal = async (
    goal: number,
): Promise<boolean> => {
    try {
        const validGoal = normalizeDailyJapGoal(goal);

        if (validGoal !== goal) {
            return false;
        }

        await AsyncStorage.setItem(
            GOAL_STORAGE_KEY,
            String(validGoal),
        );

        return true;
    } catch (error) {
        if (__DEV__) {
            console.warn('Failed to save daily jap goal:', error);
        }

        return false;
    }
};

/**
 * Reset daily jap goal to default.
 */
export const resetDailyJapGoal = async (): Promise<boolean> => {
    return saveDailyJapGoal(DEFAULT_DAILY_JAP_GOAL);
};
