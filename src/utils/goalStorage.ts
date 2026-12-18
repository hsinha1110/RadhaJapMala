import AsyncStorage from '@react-native-async-storage/async-storage';

export const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';
export const DEFAULT_DAILY_JAP_GOAL = 108;

export async function loadDailyJapGoal(): Promise<number> {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);
        if (!raw) {
            return DEFAULT_DAILY_JAP_GOAL;
        }
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_DAILY_JAP_GOAL;
    } catch {
        return DEFAULT_DAILY_JAP_GOAL;
    }
}