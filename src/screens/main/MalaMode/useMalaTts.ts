import { useCallback, useEffect, useRef } from 'react';
import { getTtsLocale, resolveTts, TtsModule } from '@/utils/japFeedback';

export const useMalaTts = (language: string) => {
  const ttsRef = useRef<TtsModule | null>(null);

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
          .catch(() => {});
      }
    } catch {}

    return () => {
      active = false;
    };
  }, [language]);

  useEffect(() => {
    return () => {
      try {
        ttsRef.current?.stop?.(true);
      } catch {}
    };
  }, []);

  const speakNaam = useCallback((text: string) => {
    try {
      ttsRef.current?.speak?.(text);
    } catch {}
  }, []);

  const stopSpeaking = useCallback(() => {
    try {
      ttsRef.current?.stop?.(true);
    } catch {}
  }, []);

  return {
    speakNaam,
    stopSpeaking,
  };
};

export default useMalaTts;