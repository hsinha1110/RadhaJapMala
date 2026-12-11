import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MalaProgressData {
    count: number;
    targetCount: number;
    completedRounds: number;
    totalMalas: number;
    updatedAt: number;
}

export const MALA_PROGRESS_STORAGE_KEY = '@radhanaamjap/mala_progress_v1';

export const DEFAULT_MALA_PROGRESS: MalaProgressData = {
    count: 0,
    targetCount: 108,
    completedRounds: 0,
    totalMalas: 0,
    updatedAt: 0,
};

type Listener = (data: MalaProgressData) => void;
const listeners = new Set<Listener>();

export async function loadMalaProgress(): Promise<MalaProgressData> {
    try {
        const raw = await AsyncStorage.getItem(MALA_PROGRESS_STORAGE_KEY);
        if (!raw) {
            return DEFAULT_MALA_PROGRESS;
        }
        const parsed = JSON.parse(raw) as Partial<MalaProgressData>;
        return {
            count: typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0,
            targetCount:
                typeof parsed.targetCount === 'number' && parsed.targetCount > 0
                    ? parsed.targetCount
                    : 108,
            completedRounds:
                typeof parsed.completedRounds === 'number' && parsed.completedRounds >= 0
                    ? parsed.completedRounds
                    : 0,
            totalMalas:
                typeof parsed.totalMalas === 'number' && parsed.totalMalas >= 0
                    ? parsed.totalMalas
                    : 0,
            updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
        };
    } catch {
        return DEFAULT_MALA_PROGRESS;
    }
}

export async function saveMalaProgress(
    next: Omit<MalaProgressData, 'updatedAt'>,
): Promise<MalaProgressData> {
    const payload: MalaProgressData = {
        ...next,
        updatedAt: Date.now(),
    };
    try {
        await AsyncStorage.setItem(MALA_PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
        // Ignore storage write errors in V1
    }
    listeners.forEach(fn => fn(payload));
    return payload;
}

export function subscribeMalaProgress(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
export interface SadhanaStreakState {
    streakDays: number;
    lastActiveDateKey: string | null;
}

const STREAK_STORAGE_KEY = '@radhanaamjap/sadhana_streak_v1';

function getTodayDateKey(now = new Date()): string {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getYesterdayDateKey(now = new Date()): string {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return getTodayDateKey(yesterday);
}

export async function loadOrUpdateSadhanaStreak(
    hasActivityToday: boolean,
): Promise<number> {
    try {
        const raw = await AsyncStorage.getItem(STREAK_STORAGE_KEY);
        const parsed: SadhanaStreakState = raw
            ? (JSON.parse(raw) as SadhanaStreakState)
            : { streakDays: 0, lastActiveDateKey: null };

        const todayKey = getTodayDateKey();
        const yesterdayKey = getYesterdayDateKey();

        let nextStreak =
            typeof parsed.streakDays === 'number' && parsed.streakDays >= 0
                ? parsed.streakDays
                : 0;
        let nextDateKey = parsed.lastActiveDateKey ?? null;

        if (hasActivityToday) {
            if (nextDateKey === todayKey) {
                nextStreak = Math.max(1, nextStreak);
            } else if (nextDateKey === yesterdayKey) {
                nextStreak = Math.max(1, nextStreak + 1);
                nextDateKey = todayKey;
            } else {
                nextStreak = 1;
                nextDateKey = todayKey;
            }

            await AsyncStorage.setItem(
                STREAK_STORAGE_KEY,
                JSON.stringify({
                    streakDays: nextStreak,
                    lastActiveDateKey: nextDateKey,
                }),
            );
        } else if (
            nextDateKey &&
            nextDateKey !== todayKey &&
            nextDateKey !== yesterdayKey
        ) {
            nextStreak = 0;
        }

        return nextStreak;
    } catch {
        return hasActivityToday ? 1 : 0;
    }
}