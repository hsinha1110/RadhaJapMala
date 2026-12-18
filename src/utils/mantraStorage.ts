
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MantraLangCode =
    | 'hi'
    | 'en'
    | 'mr'
    | 'gu'
    | 'bn'
    | 'ta';

export interface MantraItem {
    id: string;
    name: string;
    fullLine?: string;
    dailyTarget?: number;
    themeColor?: string;
    isCustom?: boolean;
    localizedNames?: Partial<Record<MantraLangCode, string>>;
    localizedFullLines?: Partial<Record<MantraLangCode, string>>;
}

export interface MantraProgress {
    count: number;
    completedMalas: number;
    totalJap: number;
}

const MANTRA_LIST_KEY = '@radha_jap_mantra_list_v1';
const ACTIVE_MANTRA_KEY = '@radha_jap_active_mantra_v1';
const MANTRA_PROGRESS_MAP_KEY =
    '@radha_jap_mantra_progress_map_v1';

export const DEFAULT_MANTRA_PROGRESS: MantraProgress = {
    count: 0,
    completedMalas: 0,
    totalJap: 0,
};

const SUPPORTED_LANGUAGES = new Set<MantraLangCode>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

export const DEFAULT_MANTRAS: MantraItem[] = [
    {
        id: 'radhe-radhe',
        name: 'राधे राधे',
        fullLine: 'राधे राधे गोविंद राधे',
        dailyTarget: 108,
        themeColor: '#E9B94F',
        localizedNames: {
            hi: 'राधे राधे',
            en: 'Radhe Radhe',
            mr: 'राधे राधे',
            gu: 'રાધે રાધે',
            bn: 'রাধে রাধে',
            ta: 'ராதே ராதே',
        },
        localizedFullLines: {
            hi: 'राधे राधे गोविंद राधे',
            en: 'Radhe Radhe Govind Radhe',
            mr: 'राधे राधे गोविंद राधे',
            gu: 'રાધે રાધે ગોવિંદ રાધે',
            bn: 'রাধে রাধে গোবিন্দ রাধে',
            ta: 'ராதே ராதே கோவிந்த ராதே',
        },
    },
    {
        id: 'hare-krishna',
        name: 'हरे कृष्ण',
        fullLine: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',
        dailyTarget: 108,
        themeColor: '#2E9D62',
        localizedNames: {
            hi: 'हरे कृष्ण',
            en: 'Hare Krishna',
            mr: 'हरे कृष्ण',
            gu: 'હરે કૃષ્ણ',
            bn: 'হরে কৃষ্ণ',
            ta: 'ஹரே கிருஷ்ண',
        },
        localizedFullLines: {
            hi: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',
            en: 'Hare Krishna Hare Krishna Krishna Krishna Hare Hare',
            mr: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',
            gu: 'હરે કૃષ્ણ હરે કૃષ્ણ કૃષ્ણ કૃષ્ણ હરે હરે',
            bn: 'হরে কৃষ্ণ হরে কৃষ্ণ কৃষ্ণ কৃষ্ণ হরে হরে',
            ta: 'ஹரே கிருஷ்ண ஹரே கிருஷ்ண கிருஷ்ண கிருஷ்ண ஹரே ஹரே',
        },
    },
    {
        id: 'om-namah-shivaya',
        name: 'ॐ नमः शिवाय',
        fullLine: 'ॐ नमः शिवाय',
        dailyTarget: 108,
        themeColor: '#5C6BC0',
        localizedNames: {
            hi: 'ॐ नमः शिवाय',
            en: 'Om Namah Shivaya',
            mr: 'ॐ नमः शिवाय',
            gu: 'ૐ નમઃ શિવાય',
            bn: 'ওঁ নমঃ শিবায়',
            ta: 'ஓம் நம சிவாய',
        },
        localizedFullLines: {
            hi: 'ॐ नमः शिवाय',
            en: 'Om Namah Shivaya',
            mr: 'ॐ नमः शिवाय',
            gu: 'ૐ નમઃ શિવાય',
            bn: 'ওঁ নমঃ শিবায়',
            ta: 'ஓம் நம சிவாய',
        },
    },
    {
        id: 'shri-ganeshaya',
        name: 'श्री गणेशाय नमः',
        fullLine: 'ॐ श्री गणेशाय नमः',
        dailyTarget: 108,
        themeColor: '#FF7043',
        localizedNames: {
            hi: 'श्री गणेशाय नमः',
            en: 'Shri Ganeshaya Namah',
            mr: 'श्री गणेशाय नमः',
            gu: 'શ્રી ગણેશાય નમઃ',
            bn: 'শ্রী গণেশায় নমঃ',
            ta: 'ஸ்ரீ கணேசாய நமஹ',
        },
        localizedFullLines: {
            hi: 'ॐ श्री गणेशाय नमः',
            en: 'Om Shri Ganeshaya Namah',
            mr: 'ॐ श्री गणेशाय नमः',
            gu: 'ૐ શ્રી ગણેશાય નમઃ',
            bn: 'ওঁ শ্রী গণেশায় নমঃ',
            ta: 'ஓம் ஸ்ரீ கணேசாய நமஹ',
        },
    },
    {
        id: 'shri-ram',
        name: 'श्री राम जय राम',
        fullLine: 'श्री राम जय राम जय जय राम',
        dailyTarget: 108,
        themeColor: '#E9B94F',
        localizedNames: {
            hi: 'श्री राम जय राम',
            en: 'Shri Ram Jai Ram',
            mr: 'श्री राम जय राम',
            gu: 'શ્રી રામ જય રામ',
            bn: 'শ্রী রাম জয় রাম',
            ta: 'ஸ்ரீ ராம் ஜெய் ராம்',
        },
        localizedFullLines: {
            hi: 'श्री राम जय राम जय जय राम',
            en: 'Shri Ram Jai Ram Jai Jai Ram',
            mr: 'श्री राम जय राम जय जय राम',
            gu: 'શ્રી રામ જય રામ જય જય રામ',
            bn: 'শ্রী রাম জয় রাম জয় জয় রাম',
            ta: 'ஸ்ரீ ராம் ஜெய் ராம் ஜெய் ஜெய் ராம்',
        },
    },
    {
        id: 'hanuman',
        name: 'ॐ हनुमते नमः',
        fullLine: 'ॐ श्री हनुमते नमः',
        dailyTarget: 108,
        themeColor: '#D93636',
        localizedNames: {
            hi: 'ॐ हनुमते नमः',
            en: 'Om Hanumate Namah',
            mr: 'ॐ हनुमते नमः',
            gu: 'ૐ હનુમતે નમઃ',
            bn: 'ওঁ হনুমতে নমঃ',
            ta: 'ஓம் ஹனுமதே நமஹ',
        },
        localizedFullLines: {
            hi: 'ॐ श्री हनुमते नमः',
            en: 'Om Shri Hanumate Namah',
            mr: 'ॐ श्री हनुमते नमः',
            gu: 'ૐ શ્રી હનુમતે નમઃ',
            bn: 'ওঁ শ্রী হনুমতে নমঃ',
            ta: 'ஓம் ஸ்ரீ ஹனுமதே நமஹ',
        },
    },
];

/**
 * Normalize supported language.
 */
const normalizeLang = (
    lng?: string,
): MantraLangCode => {
    const base = (lng || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

    return SUPPORTED_LANGUAGES.has(base as MantraLangCode)
        ? (base as MantraLangCode)
        : 'hi';
};

/**
 * Validate positive integer.
 */
const normalizePositiveInteger = (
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
 * Normalize non-negative integer.
 */
const normalizeCount = (value: unknown): number => {
    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed < 0) {
        return 0;
    }

    return Math.floor(parsed);
};

/**
 * Validate a mantra item.
 */
const isValidMantra = (item: unknown): item is MantraItem => {
    if (!item || typeof item !== 'object') {
        return false;
    }

    const mantra = item as Partial<MantraItem>;

    return (
        typeof mantra.id === 'string' &&
        mantra.id.trim().length > 0 &&
        typeof mantra.name === 'string' &&
        mantra.name.trim().length > 0
    );
};

/**
 * Localized mantra name.
 */
export const getLocalizedMantraName = (
    item: MantraItem,
    language?: string,
): string => {
    const code = normalizeLang(language);

    if (item.isCustom) {
        return item.name;
    }

    return (
        item.localizedNames?.[code] ||
        item.localizedNames?.hi ||
        item.name
    );
};

/**
 * Localized mantra full line.
 */
export const getLocalizedMantraFullLine = (
    item: MantraItem,
    language?: string,
): string => {
    const code = normalizeLang(language);

    if (item.isCustom) {
        return item.fullLine || item.name;
    }

    return (
        item.localizedFullLines?.[code] ||
        item.localizedFullLines?.hi ||
        item.fullLine ||
        getLocalizedMantraName(item, language)
    );
};

/**
 * Merge default mantra data with saved data.
 */
const mergeDefaultMantra = (
    item: MantraItem,
): MantraItem => {
    if (item.isCustom) {
        return {
            ...item,
            name: item.name.trim(),
            fullLine: item.fullLine || item.name,
            dailyTarget: normalizePositiveInteger(
                item.dailyTarget,
                108,
            ),
        };
    }

    const defaultMatch = DEFAULT_MANTRAS.find(
        mantra => mantra.id === item.id,
    );

    if (!defaultMatch) {
        return item;
    }

    return {
        ...defaultMatch,
        ...item,
        localizedNames: {
            ...defaultMatch.localizedNames,
            ...item.localizedNames,
        },
        localizedFullLines: {
            ...defaultMatch.localizedFullLines,
            ...item.localizedFullLines,
        },
    };
};

/**
 * Get saved mantras.
 */
export const getSavedMantras = async (): Promise<MantraItem[]> => {
    try {
        const raw = await AsyncStorage.getItem(MANTRA_LIST_KEY);

        if (!raw) {
            return [...DEFAULT_MANTRAS];
        }

        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return [...DEFAULT_MANTRAS];
        }

        const validItems = parsed.filter(isValidMantra);

        if (validItems.length === 0) {
            return [...DEFAULT_MANTRAS];
        }

        const mergedItems = validItems.map(mergeDefaultMantra);

        /**
         * Ensure newly added default mantras are not lost
         * when an older saved list exists.
         */
        const savedIds = new Set(
            mergedItems.map(item => item.id),
        );

        const missingDefaults = DEFAULT_MANTRAS.filter(
            item => !savedIds.has(item.id),
        );

        return [...mergedItems, ...missingDefaults];
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to load saved mantras:', error);
        }

        return [...DEFAULT_MANTRAS];
    }
};

/**
 * Add a custom mantra.
 */
export const addCustomMantra = async (
    item: Omit<MantraItem, 'id' | 'isCustom'>,
): Promise<MantraItem[]> => {
    const name = item.name?.trim();

    if (!name) {
        throw new Error('Mantra name is required.');
    }

    const existing = await getSavedMantras();

    const newItem: MantraItem = {
        ...item,
        name,
        fullLine: item.fullLine?.trim() || name,
        dailyTarget: normalizePositiveInteger(
            item.dailyTarget,
            108,
        ),
        id: `custom-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
        isCustom: true,
    };

    const updated = [newItem, ...existing];

    await AsyncStorage.setItem(
        MANTRA_LIST_KEY,
        JSON.stringify(updated),
    );

    await setActiveMantra(newItem);

    return updated;
};

/**
 * Set active mantra.
 */
export const setActiveMantra = async (
    mantra: MantraItem,
): Promise<void> => {
    if (!isValidMantra(mantra)) {
        throw new Error('Invalid mantra selected.');
    }

    await AsyncStorage.setItem(
        ACTIVE_MANTRA_KEY,
        JSON.stringify(mantra),
    );
};

/**
 * Get active mantra.
 */
export const getActiveMantra =
    async (): Promise<MantraItem | null> => {
        try {
            const raw = await AsyncStorage.getItem(ACTIVE_MANTRA_KEY);

            if (!raw) {
                return null;
            }

            const parsed: unknown = JSON.parse(raw);

            if (!isValidMantra(parsed)) {
                return null;
            }

            return mergeDefaultMantra(parsed);
        } catch (error) {
            if (__DEV__) {
                console.warn('Unable to load active mantra:', error);
            }

            return null;
        }
    };

/**
 * Progress cache.
 */
let progressMapCache: Record<string, MantraProgress> | null =
    null;

let progressLoadPromise: Promise<
    Record<string, MantraProgress>
> | null = null;

let progressWriteQueue: Promise<void> = Promise.resolve();

/**
 * Normalize a single progress item.
 */
const normalizeProgress = (
    value: unknown,
): MantraProgress => {
    if (!value || typeof value !== 'object') {
        return { ...DEFAULT_MANTRA_PROGRESS };
    }

    const saved = value as Partial<MantraProgress>;

    return {
        count: normalizeCount(saved.count),
        completedMalas: normalizeCount(saved.completedMalas),
        totalJap: normalizeCount(saved.totalJap),
    };
};

/**
 * Load progress map.
 * Concurrent loads share the same promise.
 */
const getProgressMap = async (): Promise<
    Record<string, MantraProgress>
> => {
    if (progressMapCache) {
        return progressMapCache;
    }

    if (progressLoadPromise) {
        return progressLoadPromise;
    }

    progressLoadPromise = (async () => {
        try {
            const raw = await AsyncStorage.getItem(
                MANTRA_PROGRESS_MAP_KEY,
            );

            if (!raw) {
                progressMapCache = {};
                return progressMapCache;
            }

            const parsed: unknown = JSON.parse(raw);

            if (
                !parsed ||
                typeof parsed !== 'object' ||
                Array.isArray(parsed)
            ) {
                progressMapCache = {};
                return progressMapCache;
            }

            const normalizedMap: Record<string, MantraProgress> = {};

            Object.entries(parsed).forEach(([key, value]) => {
                if (key.trim()) {
                    normalizedMap[key] = normalizeProgress(value);
                }
            });

            progressMapCache = normalizedMap;

            return progressMapCache;
        } catch (error) {
            if (__DEV__) {
                console.warn('Unable to load mantra progress:', error);
            }

            progressMapCache = {};
            return progressMapCache;
        } finally {
            progressLoadPromise = null;
        }
    })();

    return progressLoadPromise;
};

/**
 * Get progress for a specific mantra.
 */
export const getMantraProgress = async (
    mantraKey: string,
): Promise<MantraProgress> => {
    if (!mantraKey?.trim()) {
        return { ...DEFAULT_MANTRA_PROGRESS };
    }

    const map = await getProgressMap();

    const saved = map[mantraKey];

    return saved
        ? { ...saved }
        : { ...DEFAULT_MANTRA_PROGRESS };
};

/**
 * Save progress for a specific mantra.
 * Writes are serialized to prevent lost updates.
 */
export const saveMantraProgress = async (
    mantraKey: string,
    progress: MantraProgress,
): Promise<void> => {
    if (!mantraKey?.trim()) {
        return;
    }

    const cleanProgress = normalizeProgress(progress);

    const operation = progressWriteQueue
        .catch(() => undefined)
        .then(async () => {
            const map = await getProgressMap();

            const updatedMap = {
                ...map,
                [mantraKey]: cleanProgress,
            };

            await AsyncStorage.setItem(
                MANTRA_PROGRESS_MAP_KEY,
                JSON.stringify(updatedMap),
            );

            /**
             * Update cache only after successful storage write.
             */
            progressMapCache = updatedMap;
        });

    progressWriteQueue = operation;

    return operation;
};
