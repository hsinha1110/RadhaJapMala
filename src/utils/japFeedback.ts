
import { NativeModules, Vibration } from 'react-native';

export interface TtsVoiceItem {
    id: string;
    language?: string;
    name?: string;
}

export interface TtsModule {
    setDefaultLanguage?: (lang: string) => void | Promise<void>;
    setDefaultVoice?: (voiceId: string) => void | Promise<void>;
    voices?: () => Promise<TtsVoiceItem[]>;
    setDefaultRate?: (rate: number) => void | Promise<void>;
    setDefaultPitch?: (pitch: number) => void | Promise<void>;
    stop?: (interrupt?: boolean) => void | Promise<void>;
    speak: (text: string) => void | Promise<void>;
}

interface DirectVibratorNative {
    pulse?: (durationMs: number) => void;
    cancel?: () => void;
}

const VIBRATION_MS = 65;

const DirectVibrator =
    NativeModules.DirectVibrator as
    | DirectVibratorNative
    | undefined;

/**
 * Safely resolve react-native-tts.
 */
export const resolveTts = (): TtsModule | null => {
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const module = require('react-native-tts');

        const tts: TtsModule | undefined =
            module?.default ?? module;

        if (!tts || typeof tts.speak !== 'function') {
            return null;
        }

        return tts;
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to load react-native-tts:', error);
        }

        return null;
    }
};

/**
 * Normalize locale and resolve TTS language.
 *
 * hi-IN -> hi-IN
 * mr-IN -> mr-IN
 * en-US -> en-IN
 */
export const getTtsLocale = (lang: string): string => {
    const base = (lang || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

    switch (base) {
        case 'mr':
            return 'mr-IN';

        case 'bn':
            return 'bn-IN';

        case 'gu':
            return 'gu-IN';

        case 'ta':
            return 'ta-IN';

        case 'en':
            return 'en-IN';

        case 'hi':
        default:
            return 'hi-IN';
    }
};

/**
 * Start jap vibration.
 * Uses native DirectVibrator when available.
 * Falls back to React Native Vibration.
 */
export const startJapVibration = (): void => {
    try {
        if (typeof DirectVibrator?.pulse === 'function') {
            DirectVibrator.pulse(VIBRATION_MS);
            return;
        }

        Vibration.cancel();
        Vibration.vibrate(VIBRATION_MS);
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to start vibration:', error);
        }
    }
};

/**
 * Stop active jap vibration.
 */
export const stopJapVibration = (): void => {
    try {
        if (typeof DirectVibrator?.cancel === 'function') {
            DirectVibrator.cancel();
        }
    } catch (error) {
        if (__DEV__) {
            console.warn('Native vibration cancel failed:', error);
        }
    }

    try {
        Vibration.cancel();
    } catch (error) {
        if (__DEV__) {
            console.warn('Vibration cancel failed:', error);
        }
    }
};
