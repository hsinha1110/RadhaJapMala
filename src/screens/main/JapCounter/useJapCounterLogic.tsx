import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppColors } from '@/styles/colors';
import { CounterMode, FloatingBurst, PersistedJapState } from '@/navigation/types';
import { saveMalaProgress } from '@/utils/malaStorage';
import {
    getTtsLocale,
    resolveTts,
    startJapVibration,
    stopJapVibration,
    TtsModule,
} from '@/utils/japFeedback';
import {
    DEFAULT_STATE,
    FLOATING_X_OFFSETS,
    STORAGE_KEY,
    TOTAL_BEADS,
    VIBRANT_NAAM_COLORS,
} from '@/constants/data';

const AUTO_JAP_INTERVAL_MS = 1200;
const SOUND_VIBRATION_SETTINGS_KEY = '@radha_naam_jap_sound_vibration_v2';

interface SoundVibrationPrefs {
    ttsEnabled?: boolean;
    beadVibration?: boolean;
    malaCompleteVibration?: boolean;
    morningPuja?: boolean;
    aartiTime?: boolean;
    eveningJap?: boolean;
}

const isAutomaticMode = (currentMode: CounterMode): boolean =>
    currentMode === 'automatic';

const isValidCounterMode = (value: unknown): value is CounterMode =>
    value === 'manual' || value === 'mala' || value === 'automatic';

export const useJapCounterLogic = (palette: AppColors, language: string) => {
    const { t } = useTranslation();
    const navigation = useNavigation();

    const [mode, setMode] = useState<CounterMode>(
        DEFAULT_STATE.mode === 'automatic' ? 'automatic' : 'manual',
    );
    const [count, setCount] = useState<number>(DEFAULT_STATE.count);
    const [targetCount] = useState<number>(
        DEFAULT_STATE.targetCount > 0 ? DEFAULT_STATE.targetCount : 108,
    );
    const [completedRounds, setCompletedRounds] = useState<number>(DEFAULT_STATE.completedRounds);
    const [totalMalas, setTotalMalas] = useState<number>(DEFAULT_STATE.totalMalas);
    const [soundEnabled, setSoundEnabled] = useState<boolean>(DEFAULT_STATE.soundEnabled);
    const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(DEFAULT_STATE.vibrationEnabled);
    const [isAutoRunning, setIsAutoRunning] = useState<boolean>(false);
    const [isHydrated, setIsHydrated] = useState<boolean>(false);
    const [burst, setBurst] = useState<FloatingBurst>({
        color: VIBRANT_NAAM_COLORS[0],
        offsetX: 0,
        startY: 54,
        endY: -126,
    });

    const stepRef = useRef(0);
    const colorIdxRef = useRef(0);
    const rafRef = useRef<number | null>(null);
    const ttsRef = useRef<TtsModule | null>(null);
    const floatAnim = useRef(new Animated.Value(0)).current;

    const effectiveTarget = targetCount > 0 ? targetCount : 108;
    const spokenNaam = useMemo(() => t('japCounter.spokenNaam', { defaultValue: 'राधा' }), [t]);
    const colorPool = useMemo(
        () =>
            Array.from(
                new Set([
                    ...VIBRANT_NAAM_COLORS,
                    palette.secondary,
                    palette.buttonPrimary,
                    palette.primary,
                    palette.purpleDarkest,
                ]),
            ),
        [palette],
    );

    const stopAllFeedback = useCallback(() => {
        stopJapVibration();
        try {
            ttsRef.current?.stop?.(true);
        } catch { }
    }, []);

    const syncSoundVibrationFromSettings = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw) as SoundVibrationPrefs;
            if (typeof parsed.ttsEnabled === 'boolean') {
                setSoundEnabled(parsed.ttsEnabled);
                if (!parsed.ttsEnabled) {
                    try {
                        ttsRef.current?.stop?.(true);
                    } catch { }
                }
            }
            if (typeof parsed.beadVibration === 'boolean') {
                setVibrationEnabled(parsed.beadVibration);
                if (!parsed.beadVibration) {
                    stopJapVibration();
                }
            }
        } catch { }
    }, []);

    const persistSoundVibrationToSettings = useCallback(
        async (patch: Partial<SoundVibrationPrefs>) => {
            try {
                const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
                const current: SoundVibrationPrefs = raw ? JSON.parse(raw) : {};
                await AsyncStorage.setItem(
                    SOUND_VIBRATION_SETTINGS_KEY,
                    JSON.stringify({ ...current, ...patch }),
                );
            } catch { }
        },
        [],
    );

    useFocusEffect(
        useCallback(() => {
            syncSoundVibrationFromSettings();
        }, [syncSoundVibrationFromSettings]),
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
                            list.find((v: any) => (v.language || '').toLowerCase() === locale.toLowerCase()) ??
                            list.find((v: any) => (v.language || '').toLowerCase().startsWith(base));
                        if (match?.id) tts.setDefaultVoice?.(match.id);
                    })
                    .catch(() => { });
            }
        } catch { }
        return () => {
            active = false;
        };
    }, [language]);

    useEffect(() => {
        let mounted = true;
        AsyncStorage.getItem(STORAGE_KEY)
            .then(raw => {
                if (!raw || !mounted) return;
                const p = JSON.parse(raw) as Partial<PersistedJapState>;
                if (isValidCounterMode(p.mode)) {
                    setMode(p.mode === 'automatic' ? 'automatic' : 'manual');
                }
                if (typeof p.count === 'number' && p.count >= 0) {
                    setCount(Math.min(p.count, effectiveTarget - 1));
                }
                if (typeof p.completedRounds === 'number' && p.completedRounds >= 0) {
                    setCompletedRounds(p.completedRounds);
                }
                if (typeof p.totalMalas === 'number' && p.totalMalas >= 0) {
                    setTotalMalas(p.totalMalas);
                }
                if (typeof p.soundEnabled === 'boolean') setSoundEnabled(p.soundEnabled);
                if (typeof p.vibrationEnabled === 'boolean') setVibrationEnabled(p.vibrationEnabled);
            })
            .catch(() => { })
            .finally(() => {
                if (mounted) {
                    setIsHydrated(true);
                    syncSoundVibrationFromSettings();
                }
            });
        return () => {
            mounted = false;
        };
    }, [effectiveTarget, syncSoundVibrationFromSettings]);

    useEffect(() => {
        if (!isHydrated) return;
        const payload: PersistedJapState = {
            mode,
            count,
            targetCount: effectiveTarget,
            completedRounds,
            totalMalas,
            soundEnabled,
            vibrationEnabled,
        };
        const timer = setTimeout(() => {
            AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => { });
            saveMalaProgress({
                count,
                targetCount: effectiveTarget,
                completedRounds,
                totalMalas,
            }).catch(() => { });
        }, 120);
        return () => clearTimeout(timer);
    }, [isHydrated, mode, count, effectiveTarget, completedRounds, totalMalas, soundEnabled, vibrationEnabled]);

    useEffect(() => {
        if (!isAutomaticMode(mode) && isAutoRunning) {
            setIsAutoRunning(false);
            stopAllFeedback();
        }
    }, [mode, isAutoRunning, stopAllFeedback]);

    useEffect(
        () => () => {
            if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
            stopAllFeedback();
        },
        [stopAllFeedback],
    );

    const triggerFloating = useCallback(() => {
        const step = stepRef.current + 1;
        stepRef.current = step;
        let idx = Math.floor(Math.random() * colorPool.length);
        if (colorPool.length > 1 && idx === colorIdxRef.current) {
            idx = (idx + 1) % colorPool.length;
        }
        colorIdxRef.current = idx;
        setBurst({
            color: colorPool[idx],
            offsetX: FLOATING_X_OFFSETS[step % FLOATING_X_OFFSETS.length],
            startY: 48 + (step % 3) * 8,
            endY: -122 - (step % 3) * 8,
        });
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        floatAnim.stopAnimation();
        floatAnim.setValue(0);
        rafRef.current = requestAnimationFrame(() => {
            Animated.timing(floatAnim, {
                toValue: 1,
                duration: 620,
                useNativeDriver: true,
            }).start();
        });
    }, [colorPool, floatAnim]);

    const handleIncrement = useCallback(() => {
        setCount(prevCount => {
            const nextCount = prevCount + 1;
            if (nextCount >= effectiveTarget) {
                setCompletedRounds(r => r + 1);
                setTotalMalas(m => m + 1);
                return 0;
            }
            return nextCount;
        });

        triggerFloating();

        if (soundEnabled && ttsRef.current) {
            try {
                ttsRef.current.speak(spokenNaam);
            } catch { }
        }

        if (vibrationEnabled) startJapVibration();
    }, [effectiveTarget, triggerFloating, soundEnabled, vibrationEnabled, spokenNaam]);

    useEffect(() => {
        if (!isAutomaticMode(mode) || !isAutoRunning) {
            return;
        }

        const timer = setInterval(() => {
            handleIncrement();
        }, AUTO_JAP_INTERVAL_MS);

        return () => clearInterval(timer);
    }, [mode, isAutoRunning, handleIncrement]);

    const pauseAutoJap = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();
    }, [stopAllFeedback]);

    const resumeAutoJap = useCallback(() => {
        if (!isAutomaticMode(mode)) return;
        setIsAutoRunning(true);
        handleIncrement();
    }, [mode, handleIncrement]);

    const handleSelectMode = useCallback(
        (nextMode: 'manual' | 'automatic') => {
            if (nextMode === 'manual') {
                setIsAutoRunning(false);
                stopAllFeedback();
                setMode('manual');
                return;
            }
            setMode('automatic');
            setIsAutoRunning(true);
        },
        [stopAllFeedback],
    );

    const handleDecrement = useCallback(() => {
        if (count > 0) {
            setCount(prev => Math.max(0, prev - 1));
            return;
        }
        if (completedRounds > 0) {
            setCompletedRounds(r => Math.max(0, r - 1));
            setTotalMalas(m => Math.max(0, m - 1));
            setCount(Math.max(0, effectiveTarget - 1));
        }
    }, [count, completedRounds, effectiveTarget]);

    const handleReset = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();
        setCount(0);
        setCompletedRounds(0);
        setTotalMalas(0);
    }, [stopAllFeedback]);

    const handleBackPress = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();
        if (navigation.canGoBack()) navigation.goBack();
        else (navigation as { navigate: (n: string) => void }).navigate('HomeTab');
    }, [navigation, stopAllFeedback]);

    const handleOpenSettings = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();
        (navigation as { navigate: (n: string) => void }).navigate('Settings');
    }, [navigation, stopAllFeedback]);

    const handleToggleSound = useCallback(() => {
        setSoundEnabled(prev => {
            const next = !prev;
            if (!next) {
                try {
                    ttsRef.current?.stop?.(true);
                } catch { }
            }
            persistSoundVibrationToSettings({ ttsEnabled: next });
            return next;
        });
    }, [persistSoundVibrationToSettings]);

    const handleToggleVibration = useCallback(() => {
        setVibrationEnabled(prev => {
            const next = !prev;
            if (!next) stopJapVibration();
            persistSoundVibrationToSettings({ beadVibration: next });
            return next;
        });
    }, [persistSoundVibrationToSettings]);

    const animatedTranslateY = useMemo(
        () =>
            floatAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [burst.startY, burst.endY],
            }),
        [floatAnim, burst.startY, burst.endY],
    );
    const animatedOpacity = useMemo(
        () =>
            floatAnim.interpolate({
                inputRange: [0, 0.1, 0.8, 1],
                outputRange: [0, 1, 0.9, 0],
            }),
        [floatAnim],
    );
    const animatedScale = useMemo(
        () =>
            floatAnim.interpolate({
                inputRange: [0, 0.22, 1],
                outputRange: [0.88, 1.08, 0.96],
            }),
        [floatAnim],
    );

    return {
        mode,
        setMode,
        handleSelectMode,
        count,
        targetCount: effectiveTarget,
        completedRounds,
        totalMalas,
        TOTAL_BEADS,
        soundEnabled,
        setSoundEnabled,
        handleToggleSound,
        vibrationEnabled,
        isAutoRunning,
        setIsAutoRunning,
        pauseAutoJap,
        resumeAutoJap,
        burst,
        animatedOpacity,
        animatedTranslateY,
        animatedScale,
        handleIncrement,
        handleDecrement,
        handleReset,
        handleBackPress,
        handleOpenSettings,
        handleToggleVibration,
    };
};