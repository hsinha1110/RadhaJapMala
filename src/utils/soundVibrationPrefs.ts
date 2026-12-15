import { Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SOUND_VIBRATION_STORAGE_KEY = '@radha_naam_jap_sound_vibration_v2';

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

export async function getSoundVibrationPrefs(): Promise<SoundVibrationPrefs> {
    try {
        const raw = await AsyncStorage.getItem(SOUND_VIBRATION_STORAGE_KEY);
        if (!raw) {
            return DEFAULT_SOUND_VIBRATION_PREFS;
        }
        const parsed = JSON.parse(raw) as Partial<SoundVibrationPrefs>;
        return {
            ...DEFAULT_SOUND_VIBRATION_PREFS,
            ...parsed,
        };
    } catch {
        return DEFAULT_SOUND_VIBRATION_PREFS;
    }
}

export async function saveSoundVibrationPrefs(
    prefs: SoundVibrationPrefs,
): Promise<void> {
    try {
        await AsyncStorage.setItem(
            SOUND_VIBRATION_STORAGE_KEY,
            JSON.stringify(prefs),
        );
    } catch {
        // Ignore storage write errors in V1
    }
}

export function triggerBeadVibration(enabled: boolean): void {
    if (!enabled) {
        return;
    }
    Vibration.vibrate(25);
}

export function triggerMalaCompleteVibration(enabled: boolean): void {
    if (!enabled) {
        return;
    }
    Vibration.vibrate([0, 80, 60, 120]);
}