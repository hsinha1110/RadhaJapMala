import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '@/lang/i18n';

export const LANGUAGE_STORAGE_KEY = '@radha_jap_mala:selected_language';
const LEGACY_LANGUAGE_KEYS = [
    '@radha_naam_jap_app_language_v1',
    'APP_LANGUAGE',
];

const normalizeLang = (langCode?: string | null): string =>
    (langCode || '').split('-')[0].trim().toLowerCase();

export const getSavedLanguage = async (): Promise<string | null> => {
    try {
        const primary = normalizeLang(
            await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY),
        );
        if (primary) {
            return primary;
        }

        for (const legacyKey of LEGACY_LANGUAGE_KEYS) {
            const legacyValue = normalizeLang(await AsyncStorage.getItem(legacyKey));
            if (legacyValue) {
                await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, legacyValue);
                return legacyValue;
            }
        }

        return null;
    } catch {
        return null;
    }
};

export const setAppLanguage = async (langCode: string): Promise<void> => {
    const normalized = normalizeLang(langCode) || 'hi';

    try {
        await Promise.all([
            AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, normalized),
            ...LEGACY_LANGUAGE_KEYS.map(key =>
                AsyncStorage.setItem(key, normalized),
            ),
        ]);
    } catch {
        // Storage write error ignored safely
    }

    if (normalizeLang(i18n.language) !== normalized) {
        await i18n.changeLanguage(normalized);
    }
};