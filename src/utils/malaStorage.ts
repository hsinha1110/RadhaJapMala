
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MalaProgressData {
    count: number;
    targetCount: number;
    completedRounds: number;
    totalMalas: number;
    updatedAt: number;
    streakDays?: number;
    bestStreakDays?: number;
    streakBroken?: boolean;
    streakRestoresUsed?: number;
    restoreWeekKey?: string;
    lastJapDate?: string;
}

export interface SadhanaStreakState {
    streakDays: number;
    lastActiveDateKey: string | null;
}

export const MALA_PROGRESS_STORAGE_KEY =
    '@radhanaamjap/mala_progress_v1';

export const STREAK_STORAGE_KEY =
    '@radhanaamjap/sadhana_streak_v1';

export const GOAL_STORAGE_KEY =
    '@radha_naam_jap_daily_goal_v1';

export const DEFAULT_MALA_PROGRESS: MalaProgressData = {
    count: 0,
    targetCount: 108,
    completedRounds: 0,
    totalMalas: 0,
    updatedAt: 0,
    streakDays: 0,
    bestStreakDays: 0,
    streakBroken: false,
    streakRestoresUsed: 0,
    restoreWeekKey: '',
    lastJapDate: '',
};

type Listener = (data: MalaProgressData) => void;

const listeners = new Set<Listener>();

let cachedProgress: MalaProgressData | null = null;

let writeQueue: Promise<MalaProgressData> = Promise.resolve({
    ...DEFAULT_MALA_PROGRESS,
});

const DEFAULT_STREAK_STATE: SadhanaStreakState = {
    streakDays: 0,
    lastActiveDateKey: null,
};

/**
 * Safely convert a value into a non-negative integer.
 */
const toSafeInteger = (
    value: unknown,
    fallback = 0,
): number => {
    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed < 0) {
        return fallback;
    }

    return Math.floor(parsed);
};

/**
 * Validate a positive integer.
 */
const toPositiveInteger = (
    value: unknown,
    fallback: number,
): number => {
    const parsed = Number(value);

    if (
        !Number.isFinite(parsed) ||
        !Number.isInteger(parsed) ||
        parsed <= 0
    ) {
        return fallback;
    }

    return parsed;
};

/**
 * Validate date key format: YYYY-MM-DD.
 */
const isValidDateKey = (value: unknown): value is string => {
    if (typeof value !== 'string') {
        return false;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
};

/**
 * Get local date key.
 */
function getTodayDateKey(now = new Date()): string {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

/**
 * Get yesterday's local date key.
 */
function getYesterdayDateKey(now = new Date()): string {
    const yesterday = new Date(now);

    yesterday.setDate(yesterday.getDate() - 1);

    return getTodayDateKey(yesterday);
}

/**
 * Parse JSON safely.
 */
const parseJSON = <T,>(raw: string | null): T | null => {
    if (!raw) {
        return null;
    }

    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
};

/**
 * Get saved daily goal override.
 */
async function getSavedGoalOverride(): Promise<number | null> {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);

        if (raw === null || raw.trim() === '') {
            return null;
        }

        const parsed = Number(raw);

        if (
            !Number.isFinite(parsed) ||
            !Number.isInteger(parsed) ||
            parsed <= 0
        ) {
            return null;
        }

        return parsed;
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to load saved goal:', error);
        }

        return null;
    }
}

/**
 * Load Sadhana streak state.
 */
export async function getSadhanaStreakState(): Promise<SadhanaStreakState> {
    try {
        const raw = await AsyncStorage.getItem(STREAK_STORAGE_KEY);

        const parsed = parseJSON<Partial<SadhanaStreakState>>(raw);

        if (!parsed) {
            return { ...DEFAULT_STREAK_STATE };
        }

        return {
            streakDays: toSafeInteger(parsed.streakDays),
            lastActiveDateKey: isValidDateKey(parsed.lastActiveDateKey)
                ? parsed.lastActiveDateKey
                : null,
        };
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to load Sadhana streak:', error);
        }

        return { ...DEFAULT_STREAK_STATE };
    }
}

/**
 * Save streak state directly.
 */
export async function setSadhanaStreakDirect(
    streakDays: number,
    lastActiveDateKey: string | null = getTodayDateKey(),
): Promise<SadhanaStreakState> {
    const safeStreak = toSafeInteger(streakDays);

    const safeDateKey = isValidDateKey(lastActiveDateKey)
        ? lastActiveDateKey
        : null;

    const nextState: SadhanaStreakState = {
        streakDays: safeStreak,
        lastActiveDateKey: safeDateKey,
    };

    try {
        await AsyncStorage.setItem(
            STREAK_STORAGE_KEY,
            JSON.stringify(nextState),
        );
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to save Sadhana streak:', error);
        }
    }

    return nextState;
}

/**
 * Load and normalize Mala progress.
 */
export async function loadMalaProgress(): Promise<MalaProgressData> {
    try {
        const [rawProgress, streakState, goalOverride] =
            await Promise.all([
                AsyncStorage.getItem(MALA_PROGRESS_STORAGE_KEY),
                getSadhanaStreakState(),
                getSavedGoalOverride(),
            ]);

        const parsed =
            parseJSON<Partial<MalaProgressData>>(rawProgress) ?? {};

        const todayKey = getTodayDateKey();
        const yesterdayKey = getYesterdayDateKey();

        const rawLastDate = isValidDateKey(parsed.lastJapDate)
            ? parsed.lastJapDate
            : streakState.lastActiveDateKey ?? '';

        const parsedStreak = toSafeInteger(parsed.streakDays);
        const derivedStreak = Math.max(
            parsedStreak,
            streakState.streakDays,
        );

        const isBrokenByGap =
            Boolean(rawLastDate) &&
            rawLastDate !== todayKey &&
            rawLastDate !== yesterdayKey &&
            derivedStreak > 0;

        const resolvedStreak = isBrokenByGap
            ? 0
            : derivedStreak;

        const derivedBest = Math.max(
            toSafeInteger(parsed.bestStreakDays),
            resolvedStreak,
        );

        const resolvedTarget =
            goalOverride ??
            toPositiveInteger(parsed.targetCount, 108);

        const rawCount = toSafeInteger(parsed.count);

        /**
         * Counter resets when the target is completed.
         * Completed rounds and total malas are preserved.
         */
        const normalizedCount =
            rawCount >= resolvedTarget ? 0 : rawCount;

        const hydrated: MalaProgressData = {
            count: normalizedCount,
            targetCount: resolvedTarget,

            completedRounds: toSafeInteger(
                parsed.completedRounds,
            ),

            totalMalas: toSafeInteger(parsed.totalMalas),

            updatedAt: toSafeInteger(parsed.updatedAt),

            streakDays: resolvedStreak,

            bestStreakDays: derivedBest,

            streakBroken:
                Boolean(parsed.streakBroken) || isBrokenByGap,

            streakRestoresUsed: toSafeInteger(
                parsed.streakRestoresUsed,
            ),

            restoreWeekKey:
                typeof parsed.restoreWeekKey === 'string'
                    ? parsed.restoreWeekKey
                    : '',

            lastJapDate: rawLastDate,
        };

        cachedProgress = hydrated;

        return hydrated;
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to load Mala progress:', error);
        }

        return cachedProgress ?? { ...DEFAULT_MALA_PROGRESS };
    }
}

/**
 * Save Mala progress.
 *
 * Writes are serialized to prevent overlapping AsyncStorage
 * operations from overwriting newer progress.
 */
export async function saveMalaProgress(
    next: Partial<MalaProgressData> &
        Pick<MalaProgressData, 'count' | 'totalMalas'> & {
            targetCount?: number;
            completedRounds?: number;
        },
): Promise<MalaProgressData> {
    const operation = writeQueue
        .catch(() => cachedProgress ?? { ...DEFAULT_MALA_PROGRESS })
        .then(async () => {
            const existing =
                cachedProgress ?? (await loadMalaProgress());

            const goalOverride = await getSavedGoalOverride();

            const resolvedStreak =
                typeof next.streakDays === 'number' &&
                    Number.isFinite(next.streakDays)
                    ? toSafeInteger(next.streakDays)
                    : toSafeInteger(existing.streakDays);

            const resolvedBest = Math.max(
                toSafeInteger(existing.bestStreakDays),
                toSafeInteger(next.bestStreakDays),
                resolvedStreak,
            );

            const todayKey = getTodayDateKey();

            const resolvedLastDate =
                typeof next.lastJapDate === 'string' &&
                    isValidDateKey(next.lastJapDate)
                    ? next.lastJapDate
                    : resolvedStreak > 0
                        ? todayKey
                        : existing.lastJapDate ?? '';

            const resolvedTarget =
                typeof next.targetCount === 'number' &&
                    Number.isInteger(next.targetCount) &&
                    next.targetCount > 0
                    ? next.targetCount
                    : goalOverride ??
                    toPositiveInteger(existing.targetCount, 108);

            const cleanCount = toSafeInteger(next.count);

            const normalizedCount =
                cleanCount >= resolvedTarget ? 0 : cleanCount;

            const payload: MalaProgressData = {
                ...existing,
                ...next,

                count: normalizedCount,

                targetCount: resolvedTarget,

                completedRounds:
                    typeof next.completedRounds === 'number' &&
                        Number.isFinite(next.completedRounds)
                        ? toSafeInteger(next.completedRounds)
                        : toSafeInteger(existing.completedRounds),

                totalMalas: toSafeInteger(next.totalMalas),

                streakDays: resolvedStreak,

                bestStreakDays: resolvedBest,

                streakBroken:
                    typeof next.streakBroken === 'boolean'
                        ? next.streakBroken
                        : Boolean(existing.streakBroken),

                streakRestoresUsed:
                    typeof next.streakRestoresUsed === 'number' &&
                        Number.isFinite(next.streakRestoresUsed)
                        ? toSafeInteger(next.streakRestoresUsed)
                        : toSafeInteger(existing.streakRestoresUsed),

                restoreWeekKey:
                    typeof next.restoreWeekKey === 'string'
                        ? next.restoreWeekKey
                        : existing.restoreWeekKey ?? '',

                lastJapDate: resolvedLastDate,

                updatedAt: Date.now(),
            };

            try {
                await AsyncStorage.setItem(
                    MALA_PROGRESS_STORAGE_KEY,
                    JSON.stringify(payload),
                );

                if (
                    typeof next.streakDays === 'number' &&
                    Number.isFinite(next.streakDays)
                ) {
                    await setSadhanaStreakDirect(
                        resolvedStreak,
                        resolvedLastDate || todayKey,
                    );
                }

                cachedProgress = payload;

                listeners.forEach(listener => {
                    try {
                        listener(payload);
                    } catch (error) {
                        if (__DEV__) {
                            console.warn('Progress listener error:', error);
                        }
                    }
                });
            } catch (error) {
                if (__DEV__) {
                    console.warn('Unable to save Mala progress:', error);
                }

                throw error;
            }

            return payload;
        });

    writeQueue = operation;

    return operation;
}

/**
 * Subscribe to Mala progress changes.
 */
export function subscribeMalaProgress(
    listener: Listener,
): () => void {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

/**
 * Update Sadhana streak based on today's activity.
 *
 * Rules:
 * - Activity today: retain today's streak.
 * - Activity after yesterday: increment streak.
 * - Activity after a gap: restart at 1.
 * - No activity after a gap: reset streak to 0.
 */
export async function loadOrUpdateSadhanaStreak(
    hasActivityToday: boolean,
): Promise<number> {
    try {
        const currentState = await getSadhanaStreakState();

        const todayKey = getTodayDateKey();
        const yesterdayKey = getYesterdayDateKey();

        const previousStreak = currentState.streakDays;
        const previousDateKey = currentState.lastActiveDateKey;

        let nextStreak = previousStreak;
        let nextDateKey = previousDateKey;

        if (hasActivityToday) {
            if (previousDateKey === todayKey) {
                // Already active today. Do not increment again.
                nextStreak = Math.max(1, previousStreak);
            } else if (previousDateKey === yesterdayKey) {
                // Consecutive active day.
                nextStreak = previousStreak + 1;
                nextDateKey = todayKey;
            } else {
                // First activity or streak broken by a gap.
                nextStreak = 1;
                nextDateKey = todayKey;
            }
        } else if (
            previousDateKey &&
            previousDateKey !== todayKey &&
            previousDateKey !== yesterdayKey
        ) {
            // Streak expired due to missed days.
            nextStreak = 0;
        }

        const nextState: SadhanaStreakState = {
            streakDays: nextStreak,
            lastActiveDateKey: nextDateKey,
        };

        if (
            nextStreak !== previousStreak ||
            nextDateKey !== previousDateKey
        ) {
            await AsyncStorage.setItem(
                STREAK_STORAGE_KEY,
                JSON.stringify(nextState),
            );
        }

        return nextStreak;
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to update Sadhana streak:', error);
        }

        return hasActivityToday ? 1 : 0;
    }
}
