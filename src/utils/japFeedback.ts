import { NativeModules, Vibration } from 'react-native';

export interface TtsVoiceItem {
    id: string;
    language?: string;
    name?: string;
}

export interface TtsModule {
    setDefaultLanguage?: (lang: string) => void;
    setDefaultVoice?: (voiceId: string) => void;
    voices?: () => Promise<TtsVoiceItem[]>;
    setDefaultRate?: (rate: number) => void;
    setDefaultPitch?: (pitch: number) => void;
    stop?: (interrupt?: boolean) => void;
    speak: (text: string) => void;
}

interface DirectVibratorNative {
    pulse?: (durationMs: number) => void;
    cancel?: () => void;
}

const VIBRATION_MS = 65;

const { DirectVibrator } = NativeModules as {
    DirectVibrator?: DirectVibratorNative;
};

export const resolveTts = (): TtsModule | null => {
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const mod = require('react-native-tts');
        const tts: TtsModule | undefined = mod?.default ?? mod;
        return tts && typeof tts.speak === 'function' ? tts : null;
    } catch {
        return null;
    }
};

export const getTtsLocale = (lang: string): string => {
    const base = lang.toLowerCase().split('-')[0];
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

export const startJapVibration = (): void => {
    try {
        if (DirectVibrator && typeof DirectVibrator.pulse === 'function') {
            DirectVibrator.pulse(VIBRATION_MS);
            return;
        }
        Vibration.cancel();
        Vibration.vibrate(VIBRATION_MS);
    } catch {
        // Ignore vibration errors
    }
};

export const stopJapVibration = (): void => {
    try {
        if (DirectVibrator && typeof DirectVibrator.cancel === 'function') {
            DirectVibrator.cancel();
        }
        Vibration.cancel();
    } catch {
        // Ignore vibration errors
    }
};