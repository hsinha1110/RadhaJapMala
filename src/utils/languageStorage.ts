import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '@/lang/i18n';

const LANGUAGE_STORAGE_KEY = '@radha_jap_mala:selected_language';

export const getSavedLanguage = async (): Promise<string | null> => {
    try {
        return await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    } catch {
        return null;
    }
};

export const setAppLanguage = async (langCode: string): Promise<void> => {
    const normalized = (langCode || 'hi').split('-')[0];
    try {
        await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    } catch {
        // Storage write error ignored safely
    }

    if (i18n.language !== normalized) {
        await i18n.changeLanguage(normalized);
    }
};