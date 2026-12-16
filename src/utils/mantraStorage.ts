import AsyncStorage from '@react-native-async-storage/async-storage';

export type MantraLangCode = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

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
const MANTRA_PROGRESS_MAP_KEY = '@radha_jap_mantra_progress_map_v1';

export const DEFAULT_MANTRA_PROGRESS: MantraProgress = {
    count: 0,
    completedMalas: 0,
    totalJap: 0,
};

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

const normalizeLang = (lng?: string): MantraLangCode => {
    const base = (lng || 'hi').split('-')[0].toLowerCase();
    if (
        base === 'hi' ||
        base === 'en' ||
        base === 'mr' ||
        base === 'gu' ||
        base === 'bn' ||
        base === 'ta'
    ) {
        return base;
    }
    return 'hi';
};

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

export const getSavedMantras = async (): Promise<MantraItem[]> => {
    try {
        const raw = await AsyncStorage.getItem(MANTRA_LIST_KEY);
        if (!raw) return DEFAULT_MANTRAS;
        const parsed = JSON.parse(raw) as MantraItem[];
        if (!Array.isArray(parsed) || parsed.length === 0) {
            return DEFAULT_MANTRAS;
        }
        return parsed.map(item => {
            const defaultMatch = DEFAULT_MANTRAS.find(d => d.id === item.id);
            if (!defaultMatch || item.isCustom) return item;
            return {
                ...defaultMatch,
                ...item,
                localizedNames:
                    item.localizedNames || defaultMatch.localizedNames,
                localizedFullLines:
                    item.localizedFullLines || defaultMatch.localizedFullLines,
            };
        });
    } catch {
        return DEFAULT_MANTRAS;
    }
};

export const addCustomMantra = async (
    item: Omit<MantraItem, 'id' | 'isCustom'>,
): Promise<MantraItem[]> => {
    const existing = await getSavedMantras();
    const newItem: MantraItem = {
        ...item,
        id: `custom-${Date.now()}`,
        isCustom: true,
    };
    const updated = [newItem, ...existing];
    await AsyncStorage.setItem(MANTRA_LIST_KEY, JSON.stringify(updated));
    await setActiveMantra(newItem);
    return updated;
};

export const setActiveMantra = async (mantra: MantraItem): Promise<void> => {
    await AsyncStorage.setItem(ACTIVE_MANTRA_KEY, JSON.stringify(mantra));
};

export const getActiveMantra = async (): Promise<MantraItem | null> => {
    try {
        const raw = await AsyncStorage.getItem(ACTIVE_MANTRA_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as MantraItem;
        if (!parsed || parsed.isCustom) return parsed;
        const defaultMatch = DEFAULT_MANTRAS.find(d => d.id === parsed.id);
        if (!defaultMatch) return parsed;
        return {
            ...defaultMatch,
            ...parsed,
            localizedNames:
                parsed.localizedNames || defaultMatch.localizedNames,
            localizedFullLines:
                parsed.localizedFullLines || defaultMatch.localizedFullLines,
        };
    } catch {
        return null;
    }
};

let progressMapCache: Record<string, MantraProgress> | null = null;
let progressWriteQueue: Promise<void> = Promise.resolve();

const getProgressMap = async (): Promise<Record<string, MantraProgress>> => {
    if (progressMapCache) {
        return progressMapCache;
    }
    try {
        const raw = await AsyncStorage.getItem(MANTRA_PROGRESS_MAP_KEY);
        if (!raw) {
            progressMapCache = {};
            return progressMapCache;
        }
        const parsed = JSON.parse(raw) as Record<string, MantraProgress>;
        progressMapCache =
            parsed && typeof parsed === 'object' ? parsed : {};
        return progressMapCache;
    } catch {
        progressMapCache = {};
        return progressMapCache;
    }
};

export const getMantraProgress = async (
    mantraKey: string,
): Promise<MantraProgress> => {
    if (!mantraKey) return DEFAULT_MANTRA_PROGRESS;
    const map = await getProgressMap();
    const saved = map[mantraKey];
    if (!saved) return DEFAULT_MANTRA_PROGRESS;
    return {
        count: typeof saved.count === 'number' ? saved.count : 0,
        completedMalas:
            typeof saved.completedMalas === 'number' ? saved.completedMalas : 0,
        totalJap: typeof saved.totalJap === 'number' ? saved.totalJap : 0,
    };
};

export const saveMantraProgress = async (
    mantraKey: string,
    progress: MantraProgress,
): Promise<void> => {
    if (!mantraKey) return;

    const cleanProgress: MantraProgress = {
        count: Math.max(0, Number(progress.count) || 0),
        completedMalas: Math.max(0, Number(progress.completedMalas) || 0),
        totalJap: Math.max(0, Number(progress.totalJap) || 0),
    };

    progressWriteQueue = progressWriteQueue
        .catch(() => undefined)
        .then(async () => {
            const map = await getProgressMap();
            map[mantraKey] = cleanProgress;
            progressMapCache = map;
            await AsyncStorage.setItem(
                MANTRA_PROGRESS_MAP_KEY,
                JSON.stringify(map),
            );
        });

    return progressWriteQueue;
};