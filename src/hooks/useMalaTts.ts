
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  AppState,
} from 'react-native';

import type {
  AppStateStatus,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  useFocusEffect,
} from '@react-navigation/native';

import {
  getTtsLocale,
  resolveTts,
} from '@/utils/japFeedback';

import type {
  TtsModule,
} from '@/utils/japFeedback';

const SOUND_VIBRATION_SETTINGS_KEY =
  '@radha_naam_jap_sound_vibration_v2';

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

const stopTtsSafely = (
  tts: TtsModule | null,
): void => {
  try {
    tts?.stop?.(true);
  } catch {
    // Ignore TTS native stop errors.
  }
};

export const useMalaTts = (lang?: string) => {
  const resolvedLang = lang || 'hi';

  const ttsRef = useRef<TtsModule | null>(null);

  const ttsEnabledRef = useRef(true);

  const isMountedRef = useRef(true);

  const isScreenFocusedRef = useRef(false);
  const appStateRef = useRef<AppStateStatus>(
    (AppState.currentState ?? 'active') as AppStateStatus,
  );
  const syncInFlightRef = useRef<Promise<void> | null>(
    null,
  );

  const voiceRequestIdRef = useRef(0);

  const [isTtsEnabled, setIsTtsEnabled] = useState(true);

  // Mount and unmount lifecycle.
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      isScreenFocusedRef.current = false;

      voiceRequestIdRef.current += 1;

      stopTtsSafely(ttsRef.current);
      ttsRef.current = null;
    };
  }, []);

  // Stop currently speaking TTS.
  const stopSpeaking = useCallback(() => {
    stopTtsSafely(ttsRef.current);
  }, []);

  // Sync TTS preference from AsyncStorage.
  const syncTtsPref = useCallback(async (): Promise<void> => {
    if (syncInFlightRef.current) {
      return syncInFlightRef.current;
    }

    const task = (async () => {
      try {
        const raw = await AsyncStorage.getItem(
          SOUND_VIBRATION_SETTINGS_KEY,
        );

        if (!isMountedRef.current || !raw) {
          return;
        }

        const parsed = JSON.parse(
          raw,
        ) as SoundVibrationPrefs;

        if (
          typeof parsed.ttsEnabled !== 'boolean'
        ) {
          return;
        }

        const enabled = parsed.ttsEnabled;

        ttsEnabledRef.current = enabled;

        setIsTtsEnabled(prev =>
          prev === enabled ? prev : enabled,
        );

        if (!enabled) {
          stopTtsSafely(ttsRef.current);
        }
      } catch {
        // Ignore storage read and parse errors.
      }
    })();

    syncInFlightRef.current = task;

    try {
      await task;
    } finally {
      if (syncInFlightRef.current === task) {
        syncInFlightRef.current = null;
      }
    }
  }, []);

  // Screen focus and blur handling.
  useFocusEffect(
    useCallback(() => {
      isScreenFocusedRef.current = true;

      void syncTtsPref();

      return () => {
        isScreenFocusedRef.current = false;

        // Stop speech immediately when leaving screen.
        stopTtsSafely(ttsRef.current);
      };
    }, [syncTtsPref]),
  );

  // App foreground and background handling.
  useEffect(() => {
    const handleAppStateChange = (
      nextState: AppStateStatus,
    ) => {
      appStateRef.current = nextState;

      if (nextState === 'active') {
        if (isScreenFocusedRef.current) {
          void syncTtsPref();
        }

        return;
      }

      if (
        nextState === 'background' ||
        nextState === 'inactive'
      ) {
        // Prevent speech while app is not active.
        stopTtsSafely(ttsRef.current);
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      subscription.remove();
    };
  }, [syncTtsPref]);

  // Configure TTS language and voice.
  useEffect(() => {
    let active = true;

    const requestId = ++voiceRequestIdRef.current;

    const tts = resolveTts();

    ttsRef.current = tts;

    if (!tts) {
      return () => {
        active = false;
      };
    }

    const locale = getTtsLocale(resolvedLang);

    const normalizedLocale = locale.toLowerCase();

    const base = normalizedLocale.split('-')[0];

    try {
      tts.setDefaultLanguage?.(locale);

      tts.setDefaultRate?.(DEFAULT_TTS_RATE);

      tts.setDefaultPitch?.(DEFAULT_TTS_PITCH);

      if (
        typeof tts.voices === 'function' &&
        typeof tts.setDefaultVoice === 'function'
      ) {
        tts.voices()
          .then((list: unknown) => {
            if (
              !active ||
              !isMountedRef.current ||
              requestId !== voiceRequestIdRef.current ||
              !Array.isArray(list)
            ) {
              return;
            }

            const availableVoices = (
              list as TtsVoiceItem[]
            ).filter(
              voice =>
                Boolean(voice?.id) &&
                !voice?.notInstalled,
            );

            const exactMatch = availableVoices.find(
              voice =>
                (voice.language || '')
                  .toLowerCase() === normalizedLocale,
            );

            const baseMatch = availableVoices.find(
              voice => {
                const voiceLanguage = (
                  voice.language || ''
                ).toLowerCase();

                return (
                  voiceLanguage === base ||
                  voiceLanguage.startsWith(`${base}-`)
                );
              },
            );

            const selectedVoice =
              exactMatch ?? baseMatch;

            if (selectedVoice?.id) {
              tts.setDefaultVoice?.(
                selectedVoice.id,
              );
            }
          })
          .catch(() => {
            // Ignore voice lookup errors.
          });
      }
    } catch {
      // Ignore TTS configuration errors.
    }

    return () => {
      active = false;
    };
  }, [resolvedLang]);

  // Speak Naam.
  const speakNaam = useCallback(
    (
      text: string,
      interruptPrevious = true,
    ) => {
      // Do not speak if TTS is disabled.
      if (!ttsEnabledRef.current) {
        return;
      }

      // Do not speak if component is unmounted.
      if (!isMountedRef.current) {
        return;
      }

      // Do not speak when screen is not focused.
      if (!isScreenFocusedRef.current) {
        return;
      }

      // Do not speak when app is in background.
      if (appStateRef.current !== 'active') {
        return;
      }

      const cleanText = text.trim();

      if (!cleanText) {
        return;
      }

      const tts = ttsRef.current;

      if (!tts) {
        return;
      }

      try {
        if (interruptPrevious) {
          stopTtsSafely(tts);
        }

        tts.speak?.(cleanText);
      } catch {
        // Ignore TTS speak errors.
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
