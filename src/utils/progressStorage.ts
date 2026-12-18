
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    MALA_BEADS_COUNT,
    RUDRAKSHA_STORAGE_KEY,
    STORAGE_KEY as COUNTER_STORAGE_KEY,
} from '@/constants/data';

import {
    EMPTY_SLOTS,
    GOAL_STORAGE_KEYS,
    HISTORY_STORAGE_KEY,
    LEGACY_HISTORY_KEYS,
} from '@/navigation/types';

import type {
    DailyRecord,
    HistoryMap,
    SlotKey,
    TimeSlots,
} from '@/navigation/types';

export const BEADS_PER_MALA =
    MALA_BEADS_COUNT || 108;

/**
 * Convert value into a safe positive integer.
 */
export const parsePositiveInt = (
    raw: unknown,
): number => {
    if (
        typeof raw !== 'number' &&
        typeof raw !== 'string'
    ) {
        return 0;
    }

    if (typeof raw === 'string' && raw.trim() === '') {
        return 0;
    }

    const num = Number(raw);

    return Number.isFinite(num) && num > 0
        ? Math.floor(num)
        : 0;
};

/**
 * Local date key: YYYY-MM-DD
 */
export const toDateKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

/**
 * Validate date key.
 */
const isValidDateKey = (key: string): boolean => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);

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
 * Get current jap time slot.
 *
 * Morning:   05:00 - 11:59
 * Afternoon: 12:00 - 16:59
 * Evening:   17:00 - 20:59
 * Night:     21:00 - 04:59
 */
export const getCurrentTimeSlot = (
    date: Date = new Date(),
): SlotKey => {
    const hour = date.getHours();

    if (hour >= 5 && hour < 12) {
        return 'morning';
    }

    if (hour >= 12 && hour < 17) {
        return 'afternoon';
    }

    if (hour >= 17 && hour < 21) {
        return 'evening';
    }

    return 'night';
};

/**
 * Normalize all time slots.
 */
export const normalizeSlots = (
    rawSlots?: Partial<TimeSlots> | null,
): TimeSlots => ({
    morning: parsePositiveInt(rawSlots?.morning),
    afternoon: parsePositiveInt(rawSlots?.afternoon),
    evening: parsePositiveInt(rawSlots?.evening),
    night: parsePositiveInt(rawSlots?.night),
});

/**
 * Sum all time slots.
 */
export const sumSlots = (
    slots: TimeSlots,
): number => {
    return (
        slots.morning +
        slots.afternoon +
        slots.evening +
        slots.night
    );
};

/**
 * Safely parse history JSON.
 */
export const safeParseHistory = (
    raw: string | null,
): HistoryMap => {
    if (!raw) {
        return {};
    }

    try {
        const parsed: unknown = JSON.parse(raw);

        if (
            !parsed ||
            typeof parsed !== 'object' ||
            Array.isArray(parsed)
        ) {
            return {};
        }

        const normalized: HistoryMap = {};

        Object.entries(parsed).forEach(([key, value]) => {
            if (!isValidDateKey(key)) {
                return;
            }

            // Legacy format: { "2026-12-18": 108 }
            if (
                typeof value === 'number' ||
                typeof value === 'string'
            ) {
                normalized[key] = {
                    count: parsePositiveInt(value),
                    slots: { ...EMPTY_SLOTS },
                };

                return;
            }

            if (
                !value ||
                typeof value !== 'object' ||
                Array.isArray(value)
            ) {
                return;
            }

            const record = value as Partial<DailyRecord>;

            const slots = normalizeSlots(record.slots);

            normalized[key] = {
                count: Math.max(
                    parsePositiveInt(record.count),
                    sumSlots(slots),
                ),
                slots,
                updatedAt: record.updatedAt,
            };
        });

        return normalized;
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to parse jap history:', error);
        }

        return {};
    }
};

/**
 * Merge multiple history maps.
 *
 * Uses maximum values to avoid adding duplicate
 * records from primary and legacy storage.
 */
export const mergeHistoryMaps = (
    ...maps: HistoryMap[]
): HistoryMap => {
    const merged: HistoryMap = {};

    maps.forEach(map => {
        if (!map || typeof map !== 'object') {
            return;
        }

        Object.entries(map).forEach(([dateKey, record]) => {
            if (!isValidDateKey(dateKey) || !record) {
                return;
            }

            const existing = merged[dateKey] || {
                count: 0,
                slots: { ...EMPTY_SLOTS },
            };

            const existingSlots = normalizeSlots(existing.slots);
            const recordSlots = normalizeSlots(record.slots);

            const mergedSlots: TimeSlots = {
                morning: Math.max(
                    existingSlots.morning,
                    recordSlots.morning,
                ),
                afternoon: Math.max(
                    existingSlots.afternoon,
                    recordSlots.afternoon,
                ),
                evening: Math.max(
                    existingSlots.evening,
                    recordSlots.evening,
                ),
                night: Math.max(
                    existingSlots.night,
                    recordSlots.night,
                ),
            };

            merged[dateKey] = {
                count: Math.max(
                    parsePositiveInt(existing.count),
                    parsePositiveInt(record.count),
                    sumSlots(mergedSlots),
                ),
                slots: mergedSlots,
                updatedAt:
                    record.updatedAt || existing.updatedAt,
            };
        });
    });

    return merged;
};

/**
 * Safely extract cumulative counter information.
 */
const extractCounterTotal = (
    raw: string | null,
): {
    totalCount: number;
    goal: number;
} => {
    if (!raw) {
        return {
            totalCount: 0,
            goal: 0,
        };
    }

    try {
        const parsed: unknown = JSON.parse(raw);

        if (
            !parsed ||
            typeof parsed !== 'object' ||
            Array.isArray(parsed)
        ) {
            return {
                totalCount: 0,
                goal: 0,
            };
        }

        const data = parsed as Record<string, unknown>;

        const count = parsePositiveInt(data.count);
        const completedRounds = parsePositiveInt(
            data.completedRounds,
        );
        const totalMalas = parsePositiveInt(data.totalMalas);
        const totalJap = parsePositiveInt(data.totalJap);

        const totalCount = Math.max(
            count,
            Math.max(completedRounds, totalMalas) *
            BEADS_PER_MALA,
            totalJap,
        );

        return {
            totalCount,
            goal: parsePositiveInt(data.targetCount),
        };
    } catch {
        return {
            totalCount: 0,
            goal: 0,
        };
    }
};

/**
 * Read AsyncStorage safely.
 * One failed key should not break the complete sync.
 */
const safeGetItem = async (
    key: string,
): Promise<string | null> => {
    try {
        return await AsyncStorage.getItem(key);
    } catch (error) {
        if (__DEV__) {
            console.warn(`Unable to read storage key ${key}:`, error);
        }

        return null;
    }
};

/**
 * Serialize history writes to reduce concurrent overwrites.
 */
let historyWriteQueue: Promise<void> = Promise.resolve();

const saveHistoryMap = (
    historyMap: HistoryMap,
): Promise<void> => {
    const operation = historyWriteQueue
        .catch(() => undefined)
        .then(async () => {
            await AsyncStorage.setItem(
                HISTORY_STORAGE_KEY,
                JSON.stringify(historyMap),
            );
        });

    historyWriteQueue = operation;

    return operation;
};

/**
 * Load and synchronize all progress sources.
 *
 * Sources:
 * - Primary history
 * - Legacy histories
 * - Main counter
 * - Rudraksha counter
 * - Daily goal settings
 */
export const loadSyncedProgress = async (): Promise<{
    historyMap: HistoryMap;
    dailyGoal: number;
}> => {
    const keysToRead = [
        HISTORY_STORAGE_KEY,
        ...LEGACY_HISTORY_KEYS,
        COUNTER_STORAGE_KEY,
        RUDRAKSHA_STORAGE_KEY,
        ...GOAL_STORAGE_KEYS,
    ].filter(
        (key): key is string =>
            typeof key === 'string' && key.length > 0,
    );

    const uniqueKeys = [...new Set(keysToRead)];

    const entries = await Promise.all(
        uniqueKeys.map(async key => {
            const value = await safeGetItem(key);

            return [key, value] as const;
        }),
    );

    const storageMap = new Map<string, string | null>(
        entries,
    );

    /**
     * Merge primary and legacy histories.
     */
    const combinedHistory = mergeHistoryMaps(
        safeParseHistory(
            storageMap.get(HISTORY_STORAGE_KEY) ?? null,
        ),
        ...LEGACY_HISTORY_KEYS.map(key =>
            safeParseHistory(storageMap.get(key) ?? null),
        ),
    );

    /**
     * Read main counter and Rudraksha counter.
     */
    const counterInfo = extractCounterTotal(
        storageMap.get(COUNTER_STORAGE_KEY) ?? null,
    );

    const rudrakshaInfo = extractCounterTotal(
        storageMap.get(RUDRAKSHA_STORAGE_KEY) ?? null,
    );

    const liveTodayCount = Math.max(
        counterInfo.totalCount,
        rudrakshaInfo.totalCount,
    );

    const now = new Date();

    const todayKey = toDateKey(now);

    const activeSlot = getCurrentTimeSlot(now);

    let historyChanged = false;

    /**
     * Synchronize today's live jap count.
     */
    if (liveTodayCount > 0) {
        const currentRecord = combinedHistory[todayKey] || {
            count: 0,
            slots: { ...EMPTY_SLOTS },
        };

        const currentSlots = normalizeSlots(
            currentRecord.slots,
        );

        const previousCount = Math.max(
            parsePositiveInt(currentRecord.count),
            sumSlots(currentSlots),
        );

        /**
         * Add only the difference between live counter
         * and the already saved daily history.
         */
        const delta = Math.max(
            0,
            liveTodayCount - previousCount,
        );

        const nextSlots: TimeSlots = {
            ...currentSlots,
            [activeSlot]:
                currentSlots[activeSlot] +
                (
                    delta > 0
                        ? delta
                        : previousCount === 0
                            ? liveTodayCount
                            : 0
                ),
        };

        const nextCount = Math.max(
            previousCount,
            liveTodayCount,
            sumSlots(nextSlots),
        );

        const previousSlotTotal = sumSlots(currentSlots);
        const nextSlotTotal = sumSlots(nextSlots);

        historyChanged =
            nextCount !== currentRecord.count ||
            nextSlotTotal !== previousSlotTotal ||
            !combinedHistory[todayKey];

        combinedHistory[todayKey] = {
            count: nextCount,
            slots: nextSlots,
            updatedAt: now.toISOString(),
        };
    }

    /**
     * Persist history only when it has changed.
     */
    if (historyChanged) {
        try {
            await saveHistoryMap(combinedHistory);
        } catch (error) {
            if (__DEV__) {
                console.warn('Unable to save synced history:', error);
            }
        }
    }

    /**
     * Resolve daily goal.
     *
     * Priority:
     * 1. Saved goal settings
     * 2. Main counter target
     * 3. Default mala bead count
     */
    const goalValues = GOAL_STORAGE_KEYS.map(key =>
        parsePositiveInt(storageMap.get(key) ?? null),
    );

    const savedGoal =
        goalValues.find(value => value > 0) || 0;

    const dailyGoal =
        savedGoal ||
        counterInfo.goal ||
        BEADS_PER_MALA;

    return {
        historyMap: combinedHistory,
        dailyGoal,
    };
};
