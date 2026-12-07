
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './translations/en.json';
import hi from './translations/hi.json';
import mr from './translations/mr.json';
import ta from './translations/ta.json';
import gu from './translations/gu.json';
import bn from './translations/bn.json';

const LANGUAGE_KEY = 'APP_LANGUAGE';

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  mr: { translation: mr },
  ta: { translation: ta },
  gu: { translation: gu },
  bn: { translation: bn },
};

export const initLanguage = async (): Promise<void> => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);

    const initialLanguage = savedLanguage || 'hi';

    if (!i18n.isInitialized) {
      await i18n.use(initReactI18next).init({
        resources,
        lng: initialLanguage,
        fallbackLng: 'en',
        supportedLngs: ['en', 'hi', 'mr', 'gu', 'ta', 'bn'],
        defaultNS: 'translation',
        ns: ['translation'],
        interpolation: {
          escapeValue: false,
        },
        react: {
          bindI18n: 'languageChanged',
          bindI18nStore: 'added',
          useSuspense: false,
        },
        debug: __DEV__,
      });
    } else {
      await i18n.changeLanguage(initialLanguage);
    }

    console.log('i18n initialized:', i18n.isInitialized);
    console.log('Current language:', i18n.language);
  } catch (error) {
    console.log('i18n initialization error:', error);
    throw error;
  }
};

export const changeLanguage = async (
  language: string,
): Promise<void> => {
  if (!Object.prototype.hasOwnProperty.call(resources, language)) {
    throw new Error(`Unsupported language: ${language}`);
  }

  await i18n.changeLanguage(language);
  await AsyncStorage.setItem(LANGUAGE_KEY, language);

  console.log('Language changed:', i18n.language);
};

export default i18n;
