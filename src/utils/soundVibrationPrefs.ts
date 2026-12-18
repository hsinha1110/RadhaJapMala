
import { Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SOUND_VIBRATION_STORAGE_KEY =
    '@radha_naam_jap_sound_vibration_v2';

export interface SoundVibrationPrefs {
    ttsEnabled: boolean;
    beadVibration: boolean;
    malaCompleteVibration: boolean;
    morningReminder: boolean;
    eveningReminder: boolean;
}

export const DEFAULT_SOUND_VIBRATION_PREFS: SoundVibrationPrefs = {
    ttsEnabled: true,
    beadVibration: true,
    malaCompleteVibration: true,
    morningReminder: true,
    eveningReminder: true,
};

/**
 * Validate saved preferences.
 * Only boolean values are accepted.
 */
const normalizePrefs = (
    value: unknown,
): SoundVibrationPrefs => {
    if (
        !value ||
        typeof value !== 'object' ||
        Array.isArray(value)
    ) {
        return { ...DEFAULT_SOUND_VIBRATION_PREFS };
    }

    const parsed = value as Partial<SoundVibrationPrefs>;

    return {
        ttsEnabled:
            typeof parsed.ttsEnabled === 'boolean'
                ? parsed.ttsEnabled
                : DEFAULT_SOUND_VIBRATION_PREFS.ttsEnabled,

        beadVibration:
            typeof parsed.beadVibration === 'boolean'
                ? parsed.beadVibration
                : DEFAULT_SOUND_VIBRATION_PREFS.beadVibration,

        malaCompleteVibration:
            typeof parsed.malaCompleteVibration === 'boolean'
                ? parsed.malaCompleteVibration
                : DEFAULT_SOUND_VIBRATION_PREFS.malaCompleteVibration,

        morningReminder:
            typeof parsed.morningReminder === 'boolean'
                ? parsed.morningReminder
                : DEFAULT_SOUND_VIBRATION_PREFS.morningReminder,

        eveningReminder:
            typeof parsed.eveningReminder === 'boolean'
                ? parsed.eveningReminder
                : DEFAULT_SOUND_VIBRATION_PREFS.eveningReminder,
    };
};

/**
 * Get sound and vibration preferences.
 */
export const getSoundVibrationPrefs =
    async (): Promise<SoundVibrationPrefs> => {
        try {
            const raw = await AsyncStorage.getItem(
                SOUND_VIBRATION_STORAGE_KEY,
            );

            if (!raw) {
                return { ...DEFAULT_SOUND_VIBRATION_PREFS };
            }

            const parsed: unknown = JSON.parse(raw);

            return normalizePrefs(parsed);
        } catch (error) {
            if (__DEV__) {
                console.warn(
                    'Unable to load sound/vibration preferences:',
                    error,
                );
            }

            return { ...DEFAULT_SOUND_VIBRATION_PREFS };
        }
    };

/**
 * Save sound and vibration preferences.
 */
export const saveSoundVibrationPrefs = async (
    prefs: SoundVibrationPrefs,
): Promise<void> => {
    try {
        const normalized = normalizePrefs(prefs);

        await AsyncStorage.setItem(
            SOUND_VIBRATION_STORAGE_KEY,
            JSON.stringify(normalized),
        );
    } catch (error) {
        if (__DEV__) {
            console.warn(
                'Unable to save sound/vibration preferences:',
                error,
            );
        }

        throw error;
    }
};

/**
 * Trigger vibration for individual bead.
 */
export const triggerBeadVibration = (
    enabled: boolean,
): void => {
    if (!enabled) {
        return;
    }

    try {
        Vibration.vibrate(25);
    } catch (error) {
        if (__DEV__) {
            console.warn('Bead vibration failed:', error);
        }
    }
};

/**
 * Trigger vibration when mala is completed.
 */
export const triggerMalaCompleteVibration = (
    enabled: boolean,
): void => {
    if (!enabled) {
        return;
    }

    try {
        Vibration.vibrate([0, 80, 60, 120]);
    } catch (error) {
        if (__DEV__) {
            console.warn('Mala completion vibration failed:', error);
        }
    }
};

/**
 * Stop active vibration.
 */
export const stopSoundVibration = (): void => {
    try {
        Vibration.cancel();
    } catch (error) {
        if (__DEV__) {
            console.warn('Unable to cancel vibration:', error);
        }
    }
};
