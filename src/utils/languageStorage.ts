
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '@/lang/i18n';

export const LANGUAGE_STORAGE_KEY =
    '@radha_jap_mala:selected_language';

const LEGACY_LANGUAGE_KEYS = [
    '@radha_naam_jap_app_language_v1',
    'APP_LANGUAGE',
] as const;

export type SupportedLanguage =
    | 'hi'
    | 'en'
    | 'mr'
    | 'gu'
    | 'bn'
    | 'ta';

const SUPPORTED_LANGUAGES = new Set<SupportedLanguage>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

/**
 * Normalize and validate language code.
 *
 * hi-IN -> hi
 * mr_IN -> mr
 * en-US -> en
 */
export const normalizeLang = (
    langCode?: string | null,
): SupportedLanguage | null => {
    const base = (langCode || '')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

    if (SUPPORTED_LANGUAGES.has(base as SupportedLanguage)) {
        return base as SupportedLanguage;
    }

    return null;
};

/**
 * Get saved language.
 *
 * Checks primary storage first.
 * If not available, checks legacy keys and migrates
 * valid language into the primary storage key.
 */
export const getSavedLanguage =
    async (): Promise<SupportedLanguage | null> => {
        try {
            const primaryValue = await AsyncStorage.getItem(
                LANGUAGE_STORAGE_KEY,
            );

            const primaryLanguage = normalizeLang(primaryValue);

            if (primaryLanguage) {
                return primaryLanguage;
            }

            for (const legacyKey of LEGACY_LANGUAGE_KEYS) {
                const legacyValue = await AsyncStorage.getItem(
                    legacyKey,
                );

                const legacyLanguage = normalizeLang(legacyValue);

                if (legacyLanguage) {
                    try {
                        await AsyncStorage.setItem(
                            LANGUAGE_STORAGE_KEY,
                            legacyLanguage,
                        );
                    } catch (error) {
                        if (__DEV__) {
                            console.warn(
                                'Language migration failed:',
                                error,
                            );
                        }
                    }

                    return legacyLanguage;
                }
            }

            return null;
        } catch (error) {
            if (__DEV__) {
                console.warn(
                    'Failed to load saved language:',
                    error,
                );
            }

            return null;
        }
    };

/**
 * Save and apply selected app language.
 *
 * Language change is applied even if AsyncStorage
 * fails, so the current session can still use the
 * selected language.
 */
export const setAppLanguage = async (
    langCode: string,
): Promise<void> => {
    const normalized = normalizeLang(langCode) ?? 'hi';

    try {
        await Promise.all([
            AsyncStorage.setItem(
                LANGUAGE_STORAGE_KEY,
                normalized,
            ),
            ...LEGACY_LANGUAGE_KEYS.map(key =>
                AsyncStorage.setItem(key, normalized),
            ),
        ]);
    } catch (error) {
        if (__DEV__) {
            console.warn(
                'Failed to save app language:',
                error,
            );
        }
    }

    try {
        const currentLanguage = normalizeLang(
            i18n.resolvedLanguage || i18n.language,
        );

        if (currentLanguage !== normalized) {
            await i18n.changeLanguage(normalized);
        }
    } catch (error) {
        if (__DEV__) {
            console.warn(
                'Failed to change app language:',
                error,
            );
        }

        throw error;
    }
};
