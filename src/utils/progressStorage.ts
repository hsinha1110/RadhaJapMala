import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    MALA_BEADS_COUNT,
    RUDRAKSHA_STORAGE_KEY,
    STORAGE_KEY as COUNTER_STORAGE_KEY,
} from '@/constants/data';
import {
    DailyRecord,
    EMPTY_SLOTS,
    GOAL_STORAGE_KEYS,
    HISTORY_STORAGE_KEY,
    HistoryMap,
    LEGACY_HISTORY_KEYS,
    SlotKey,
    TimeSlots,
} from '@/navigation/types';

export const BEADS_PER_MALA = MALA_BEADS_COUNT || 108;

export const toDateKey = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const parsePositiveInt = (raw: unknown): number => {
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
};

export const getCurrentTimeSlot = (date = new Date()): SlotKey => {
    const hour = date.getHours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
};

export const normalizeSlots = (rawSlots?: Partial<TimeSlots>): TimeSlots => ({
    morning: parsePositiveInt(rawSlots?.morning),
    afternoon: parsePositiveInt(rawSlots?.afternoon),
    evening: parsePositiveInt(rawSlots?.evening),
    night: parsePositiveInt(rawSlots?.night),
});

export const sumSlots = (slots: TimeSlots): number =>
    slots.morning + slots.afternoon + slots.evening + slots.night;

export const safeParseHistory = (raw: string | null): HistoryMap => {
    if (!raw) return {};
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};
        const normalized: HistoryMap = {};

        Object.entries(parsed).forEach(([key, val]) => {
            if (typeof val === 'number') {
                normalized[key] = { count: parsePositiveInt(val), slots: { ...EMPTY_SLOTS } };
            } else if (val && typeof val === 'object') {
                const rec = val as Partial<DailyRecord>;
                const slots = normalizeSlots(rec.slots);
                normalized[key] = {
                    count: Math.max(parsePositiveInt(rec.count), sumSlots(slots)),
                    slots,
                    updatedAt: rec.updatedAt,
                };
            }
        });

        return normalized;
    } catch {
        return {};
    }
};

export const mergeHistoryMaps = (...maps: HistoryMap[]): HistoryMap => {
    const merged: HistoryMap = {};
    maps.forEach(map => {
        Object.entries(map).forEach(([dateKey, record]) => {
            const existing = merged[dateKey] || { count: 0, slots: { ...EMPTY_SLOTS } };
            const mergedSlots: TimeSlots = {
                morning: Math.max(existing.slots.morning, record.slots.morning),
                afternoon: Math.max(existing.slots.afternoon, record.slots.afternoon),
                evening: Math.max(existing.slots.evening, record.slots.evening),
                night: Math.max(existing.slots.night, record.slots.night),
            };
            merged[dateKey] = {
                count: Math.max(existing.count, record.count, sumSlots(mergedSlots)),
                slots: mergedSlots,
                updatedAt: record.updatedAt || existing.updatedAt,
            };
        });
    });
    return merged;
};

const extractCounterTotal = (raw: string | null): { totalCount: number; goal: number } => {
    if (!raw) return { totalCount: 0, goal: 0 };
    try {
        const parsed = JSON.parse(raw);
        const count = parsePositiveInt(parsed?.count);
        const completedRounds = parsePositiveInt(parsed?.completedRounds);
        const totalMalas = parsePositiveInt(parsed?.totalMalas);
        const totalJap = parsePositiveInt(parsed?.totalJap);
        const totalCount = Math.max(
            count,
            Math.max(completedRounds, totalMalas) * BEADS_PER_MALA,
            totalJap,
        );
        return { totalCount, goal: parsePositiveInt(parsed?.targetCount) };
    } catch {
        return { totalCount: 0, goal: 0 };
    }
};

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
    ].filter((k): k is string => Boolean(k));

    const entries = await Promise.all(
        keysToRead.map(async key => [key, await AsyncStorage.getItem(key)] as const),
    );
    const kv = new Map<string, string | null>(entries);

    const combinedHistory = mergeHistoryMaps(
        safeParseHistory(kv.get(HISTORY_STORAGE_KEY) ?? null),
        ...LEGACY_HISTORY_KEYS.map(k => safeParseHistory(kv.get(k) ?? null)),
    );

    const counterInfo = extractCounterTotal(kv.get(COUNTER_STORAGE_KEY) ?? null);
    const rudrakshaInfo = extractCounterTotal(kv.get(RUDRAKSHA_STORAGE_KEY) ?? null);
    const liveTodayCount = Math.max(counterInfo.totalCount, rudrakshaInfo.totalCount);

    const now = new Date();
    const todayKey = toDateKey(now);
    const activeSlot = getCurrentTimeSlot(now);

    if (liveTodayCount > 0) {
        const currentRecord = combinedHistory[todayKey] || {
            count: 0,
            slots: { ...EMPTY_SLOTS },
        };
        const currentSlots = normalizeSlots(currentRecord.slots);
        const delta = Math.max(0, liveTodayCount - currentRecord.count);
        const nextSlots: TimeSlots = {
            ...currentSlots,
            [activeSlot]:
                currentSlots[activeSlot] +
                (delta > 0 ? delta : sumSlots(currentSlots) === 0 ? liveTodayCount : 0),
        };

        combinedHistory[todayKey] = {
            count: Math.max(currentRecord.count, liveTodayCount, sumSlots(nextSlots)),
            slots: nextSlots,
            updatedAt: now.toISOString(),
        };

        await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(combinedHistory));
    }

    const goalValues = GOAL_STORAGE_KEYS.map(k => parsePositiveInt(kv.get(k) ?? null));
    const dailyGoal = goalValues.find(v => v > 0) || counterInfo.goal || BEADS_PER_MALA;

    return { historyMap: combinedHistory, dailyGoal };
};