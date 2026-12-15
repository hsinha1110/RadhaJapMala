import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { getTtsLocale, resolveTts, TtsModule } from '@/utils/japFeedback';

const SOUND_VIBRATION_SETTINGS_KEY = '@radha_naam_jap_sound_vibration_v2';

interface SoundVibrationPrefs {
  ttsEnabled?: boolean;
}

export const useMalaTts = (language: string) => {
  const ttsRef = useRef<TtsModule | null>(null);
  const ttsEnabledRef = useRef<boolean>(true);
  const [isTtsEnabled, setIsTtsEnabled] = useState<boolean>(true);

  const syncTtsPref = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SoundVibrationPrefs;
      if (typeof parsed.ttsEnabled === 'boolean') {
        ttsEnabledRef.current = parsed.ttsEnabled;
        setIsTtsEnabled(parsed.ttsEnabled);
        if (!parsed.ttsEnabled) {
          try {
            ttsRef.current?.stop?.(true);
          } catch { }
        }
      }
    } catch { }
  }, []);

  useEffect(() => {
    syncTtsPref();
  }, [syncTtsPref]);

  useFocusEffect(
    useCallback(() => {
      syncTtsPref();
    }, [syncTtsPref]),
  );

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
    const base = locale.split('-')[0].toLowerCase();

    try {
      tts.setDefaultLanguage?.(locale);
      tts.setDefaultRate?.(0.52);
      tts.setDefaultPitch?.(1.0);

      if (typeof tts.voices === 'function' && typeof tts.setDefaultVoice === 'function') {
        tts
          .voices()
          .then((list: any) => {
            if (!active || !Array.isArray(list)) return;
            const match =
              list.find(
                (v: any) => (v.language || '').toLowerCase() === locale.toLowerCase(),
              ) ??
              list.find((v: any) =>
                (v.language || '').toLowerCase().startsWith(base),
              );
            if (match?.id) {
              tts.setDefaultVoice?.(match.id);
            }
          })
          .catch(() => { });
      }
    } catch { }

    return () => {
      active = false;
    };
  }, [language]);

  useEffect(() => {
    return () => {
      try {
        ttsRef.current?.stop?.(true);
      } catch { }
    };
  }, []);

  const speakNaam = useCallback((text: string) => {
    if (!ttsEnabledRef.current) return;
    try {
      ttsRef.current?.speak?.(text);
    } catch { }
  }, []);

  const stopSpeaking = useCallback(() => {
    try {
      ttsRef.current?.stop?.(true);
    } catch { }
  }, []);

  return {
    speakNaam,
    stopSpeaking,
    isTtsEnabled,
    refreshTtsPref: syncTtsPref,
  };
};

export default useMalaTts;