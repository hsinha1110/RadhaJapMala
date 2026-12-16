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

export const MALA_PROGRESS_STORAGE_KEY = '@radhanaamjap/mala_progress_v1';
export const STREAK_STORAGE_KEY = '@radhanaamjap/sadhana_streak_v1';
export const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';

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
let writeQueue: Promise<MalaProgressData> = Promise.resolve(
    DEFAULT_MALA_PROGRESS,
);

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

async function getSavedGoalOverride(): Promise<number | null> {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);
        if (!raw) return null;
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
        return null;
    }
}

export async function getSadhanaStreakState(): Promise<SadhanaStreakState> {
    try {
        const raw = await AsyncStorage.getItem(STREAK_STORAGE_KEY);
        if (!raw) {
            return { streakDays: 0, lastActiveDateKey: null };
        }
        const parsed = JSON.parse(raw) as Partial<SadhanaStreakState>;
        return {
            streakDays:
                typeof parsed.streakDays === 'number' && parsed.streakDays >= 0
                    ? parsed.streakDays
                    : 0,
            lastActiveDateKey:
                typeof parsed.lastActiveDateKey === 'string'
                    ? parsed.lastActiveDateKey
                    : null,
        };
    } catch {
        return { streakDays: 0, lastActiveDateKey: null };
    }
}

export async function setSadhanaStreakDirect(
    streakDays: number,
    lastActiveDateKey: string | null = getTodayDateKey(),
): Promise<SadhanaStreakState> {
    const safeStreak = Math.max(0, Math.floor(streakDays));
    const nextState: SadhanaStreakState = {
        streakDays: safeStreak,
        lastActiveDateKey,
    };
    try {
        await AsyncStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
        // Ignore streak storage write errors
    }
    return nextState;
}

export async function loadMalaProgress(): Promise<MalaProgressData> {
    try {
        const [rawProgress, streakState, goalOverride] = await Promise.all([
            AsyncStorage.getItem(MALA_PROGRESS_STORAGE_KEY),
            getSadhanaStreakState(),
            getSavedGoalOverride(),
        ]);

        const parsed: Partial<MalaProgressData> = rawProgress
            ? (JSON.parse(rawProgress) as Partial<MalaProgressData>)
            : {};

        const todayKey = getTodayDateKey();
        const yesterdayKey = getYesterdayDateKey();
        const rawLastDate =
            typeof parsed.lastJapDate === 'string' && parsed.lastJapDate
                ? parsed.lastJapDate
                : (streakState.lastActiveDateKey ?? '');

        let derivedStreak =
            typeof parsed.streakDays === 'number' && parsed.streakDays >= 0
                ? Math.max(parsed.streakDays, streakState.streakDays)
                : streakState.streakDays;

        const isBrokenByGap =
            Boolean(rawLastDate) &&
            rawLastDate !== todayKey &&
            rawLastDate !== yesterdayKey &&
            derivedStreak > 0;

        if (isBrokenByGap) {
            derivedStreak = 0;
        }

        const derivedBest = Math.max(
            typeof parsed.bestStreakDays === 'number' && parsed.bestStreakDays >= 0
                ? parsed.bestStreakDays
                : 0,
            derivedStreak,
        );

        const resolvedTarget =
            typeof goalOverride === 'number' && goalOverride > 0
                ? goalOverride
                : typeof parsed.targetCount === 'number' && parsed.targetCount > 0
                    ? parsed.targetCount
                    : 108;

        const rawCount =
            typeof parsed.count === 'number' && parsed.count >= 0
                ? parsed.count
                : 0;
        const normalizedCount = rawCount >= resolvedTarget ? 0 : rawCount;

        const hydrated: MalaProgressData = {
            count: normalizedCount,
            targetCount: resolvedTarget,
            completedRounds:
                typeof parsed.completedRounds === 'number' &&
                    parsed.completedRounds >= 0
                    ? parsed.completedRounds
                    : 0,
            totalMalas:
                typeof parsed.totalMalas === 'number' && parsed.totalMalas >= 0
                    ? parsed.totalMalas
                    : 0,
            updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
            streakDays: derivedStreak,
            bestStreakDays: derivedBest,
            streakBroken: Boolean(parsed.streakBroken) || isBrokenByGap,
            streakRestoresUsed:
                typeof parsed.streakRestoresUsed === 'number' &&
                    parsed.streakRestoresUsed >= 0
                    ? parsed.streakRestoresUsed
                    : 0,
            restoreWeekKey:
                typeof parsed.restoreWeekKey === 'string'
                    ? parsed.restoreWeekKey
                    : '',
            lastJapDate: rawLastDate,
        };

        cachedProgress = hydrated;
        return hydrated;
    } catch {
        return cachedProgress ?? DEFAULT_MALA_PROGRESS;
    }
}

export async function saveMalaProgress(
    next: Partial<MalaProgressData> &
        Pick<MalaProgressData, 'count' | 'totalMalas'> & {
            targetCount?: number;
            completedRounds?: number;
        },
): Promise<MalaProgressData> {
    writeQueue = writeQueue.catch(() => DEFAULT_MALA_PROGRESS).then(async () => {
        const existing = cachedProgress ?? (await loadMalaProgress());
        const goalOverride = await getSavedGoalOverride();

        const resolvedStreak =
            typeof next.streakDays === 'number' && next.streakDays >= 0
                ? next.streakDays
                : (existing.streakDays ?? 0);

        const resolvedBest = Math.max(
            existing.bestStreakDays ?? 0,
            next.bestStreakDays ?? 0,
            resolvedStreak,
        );

        const todayKey = getTodayDateKey();
        const resolvedLastDate =
            typeof next.lastJapDate === 'string' && next.lastJapDate
                ? next.lastJapDate
                : resolvedStreak > 0
                    ? todayKey
                    : (existing.lastJapDate ?? '');

        const resolvedTarget =
            typeof next.targetCount === 'number' && next.targetCount > 0
                ? next.targetCount
                : typeof goalOverride === 'number' && goalOverride > 0
                    ? goalOverride
                    : existing.targetCount > 0
                        ? existing.targetCount
                        : 108;

        const cleanCount = Math.max(0, next.count);
        const normalizedCount = cleanCount >= resolvedTarget ? 0 : cleanCount;

        const payload: MalaProgressData = {
            ...existing,
            ...next,
            count: normalizedCount,
            targetCount: resolvedTarget,
            completedRounds:
                typeof next.completedRounds === 'number' &&
                    next.completedRounds >= 0
                    ? next.completedRounds
                    : existing.completedRounds,
            totalMalas: Math.max(0, next.totalMalas),
            streakDays: resolvedStreak,
            bestStreakDays: resolvedBest,
            streakBroken: Boolean(next.streakBroken),
            streakRestoresUsed:
                typeof next.streakRestoresUsed === 'number' &&
                    next.streakRestoresUsed >= 0
                    ? next.streakRestoresUsed
                    : (existing.streakRestoresUsed ?? 0),
            restoreWeekKey:
                typeof next.restoreWeekKey === 'string'
                    ? next.restoreWeekKey
                    : (existing.restoreWeekKey ?? ''),
            lastJapDate: resolvedLastDate,
            updatedAt: Date.now(),
        };

        cachedProgress = payload;

        try {
            await AsyncStorage.setItem(
                MALA_PROGRESS_STORAGE_KEY,
                JSON.stringify(payload),
            );
            if (typeof next.streakDays === 'number' && next.streakDays >= 0) {
                await setSadhanaStreakDirect(
                    resolvedStreak,
                    resolvedLastDate || todayKey,
                );
            }
        } catch {
            // Ignore storage write errors in V1
        }

        listeners.forEach(fn => fn(payload));
        return payload;
    });

    return writeQueue;
}

export function subscribeMalaProgress(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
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
                nextStreak = Math.max(1, nextStreak);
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