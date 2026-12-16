import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { getTtsLocale, resolveTts, TtsModule } from '@/utils/japFeedback';

const SOUND_VIBRATION_SETTINGS_KEY = '@radha_naam_jap_sound_vibration_v2';
const DEFAULT_TTS_RATE = 0.52;
const DEFAULT_TTS_PITCH = 1.0;

interface SoundVibrationPrefs {
  ttsEnabled?: boolean;
}

interface TtsVoiceItem {
  id?: string;
  language?: string;
  networkConnectionRequired?: boolean;
  notInstalled?: boolean;
}

export const useMalaTts = (language: string) => {
  const ttsRef = useRef<TtsModule | null>(null);
  const ttsEnabledRef = useRef<boolean>(true);
  const [isTtsEnabled, setIsTtsEnabled] = useState<boolean>(true);

  const stopSpeaking = useCallback(() => {
    try {
      ttsRef.current?.stop?.(true);
    } catch {
      // Ignore TTS native stop errors
    }
  }, []);

  const syncTtsPref = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as SoundVibrationPrefs;
      if (typeof parsed.ttsEnabled === 'boolean') {
        ttsEnabledRef.current = parsed.ttsEnabled;
        setIsTtsEnabled(parsed.ttsEnabled);

        if (!parsed.ttsEnabled) {
          stopSpeaking();
        }
      }
    } catch {
      // Ignore storage read/parse errors
    }
  }, [stopSpeaking]);

  useEffect(() => {
    void syncTtsPref();
  }, [syncTtsPref]);

  useFocusEffect(
    useCallback(() => {
      void syncTtsPref();
    }, [syncTtsPref]),
  );

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void syncTtsPref();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, [syncTtsPref]);

  useEffect(() => {
    let active = true;
    const tts = resolveTts();
    ttsRef.current = tts;

    if (!tts) {
      return () => {
        active = false;
      };
    }

    const locale = getTtsLocale(language);
    const normalizedLocale = locale.toLowerCase();
    const base = normalizedLocale.split('-')[0];

    try {
      tts.setDefaultLanguage?.(locale);
      tts.setDefaultRate?.(DEFAULT_TTS_RATE);
      tts.setDefaultPitch?.(DEFAULT_TTS_PITCH);

      if (typeof tts.voices === 'function' && typeof tts.setDefaultVoice === 'function') {
        tts
          .voices()
          .then((list: unknown) => {
            if (!active || !Array.isArray(list)) {
              return;
            }

            const availableVoices = (list as TtsVoiceItem[]).filter(
              v => Boolean(v?.id) && !v?.notInstalled,
            );

            const exactMatch = availableVoices.find(
              v => (v.language || '').toLowerCase() === normalizedLocale,
            );
            const baseMatch = availableVoices.find(v =>
              (v.language || '').toLowerCase().startsWith(`${base}-`) ||
              (v.language || '').toLowerCase() === base,
            );

            const selectedVoice = exactMatch ?? baseMatch;
            if (selectedVoice?.id) {
              tts.setDefaultVoice?.(selectedVoice.id);
            }
          })
          .catch(() => {
            // Ignore voice lookup errors on devices without extra voices
          });
      }
    } catch {
      // Ignore TTS configuration errors
    }

    return () => {
      active = false;
    };
  }, [language]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const speakNaam = useCallback(
    (text: string, interruptPrevious = true) => {
      if (!ttsEnabledRef.current) {
        return;
      }

      const cleanText = text.trim();
      if (!cleanText) {
        return;
      }

      try {
        if (interruptPrevious) {
          ttsRef.current?.stop?.(true);
        }
        ttsRef.current?.speak?.(cleanText);
      } catch {
        // Ignore TTS speak errors
      }
    },
    [],
  );

  return {
    speakNaam,
    stopSpeaking,
    isTtsEnabled,
    refreshTtsPref: syncTtsPref,
  };
};

export default useMalaTts;