import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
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

export const useJapCounterLogic = (palette: AppColors, language: string) => {
    const { t } = useTranslation();
    const navigation = useNavigation();

    const [mode, setMode] = useState<CounterMode>(DEFAULT_STATE.mode);
    const [count, setCount] = useState<number>(DEFAULT_STATE.count);
    const [targetCount] = useState<number>(DEFAULT_STATE.targetCount);
    const [completedRounds, setCompletedRounds] = useState<number>(DEFAULT_STATE.completedRounds);
    const [totalMalas, setTotalMalas] = useState<number>(DEFAULT_STATE.totalMalas);
    const [soundEnabled, setSoundEnabled] = useState<boolean>(DEFAULT_STATE.soundEnabled);
    const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(DEFAULT_STATE.vibrationEnabled);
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

    const spokenNaam = useMemo(() => t('japCounter.spokenNaam', { defaultValue: 'राधा' }), [t]);
    const colorPool = useMemo(
        () => Array.from(new Set([...VIBRANT_NAAM_COLORS, palette.secondary, palette.buttonPrimary, palette.primary, palette.purpleDarkest])),
        [palette],
    );

    useEffect(() => {
        let active = true;
        const tts = resolveTts();
        ttsRef.current = tts;
        if (!tts) return () => { active = false; };

        const locale = getTtsLocale(language);
        const base = locale.split('-')[0].toLowerCase();
        try {
            tts.setDefaultLanguage?.(locale);
            tts.setDefaultRate?.(0.52);
            tts.setDefaultPitch?.(1.0);
            if (typeof tts.voices === 'function' && typeof tts.setDefaultVoice === 'function') {
                tts.voices().then((list: any) => {
                    if (!active || !Array.isArray(list)) return;
                    const match =
                        list.find((v: any) => (v.language || '').toLowerCase() === locale.toLowerCase()) ??
                        list.find((v: any) => (v.language || '').toLowerCase().startsWith(base));
                    if (match?.id) tts.setDefaultVoice?.(match.id);
                }).catch(() => { });
            }
        } catch { }
        return () => { active = false; };
    }, [language]);

    useEffect(() => {
        let mounted = true;
        AsyncStorage.getItem(STORAGE_KEY)
            .then(raw => {
                if (!raw || !mounted) return;
                const p = JSON.parse(raw) as Partial<PersistedJapState>;
                if (p.mode === 'manual' || p.mode === 'mala') setMode(p.mode);
                if (typeof p.count === 'number' && p.count >= 0) setCount(p.count);
                if (typeof p.completedRounds === 'number' && p.completedRounds >= 0) setCompletedRounds(p.completedRounds);
                if (typeof p.totalMalas === 'number' && p.totalMalas >= 0) setTotalMalas(p.totalMalas);
                if (typeof p.soundEnabled === 'boolean') setSoundEnabled(p.soundEnabled);
                if (typeof p.vibrationEnabled === 'boolean') setVibrationEnabled(p.vibrationEnabled);
            })
            .catch(() => { })
            .finally(() => { if (mounted) setIsHydrated(true); });
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        if (!isHydrated) return;
        const payload: PersistedJapState = { mode, count, targetCount, completedRounds, totalMalas, soundEnabled, vibrationEnabled };
        const timer = setTimeout(() => {
            AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => { });
            saveMalaProgress({ count, targetCount, completedRounds, totalMalas }).catch(() => { });
        }, 120);
        return () => clearTimeout(timer);
    }, [isHydrated, mode, count, targetCount, completedRounds, totalMalas, soundEnabled, vibrationEnabled]);

    useEffect(() => () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        stopJapVibration();
        try { ttsRef.current?.stop?.(true); } catch { }
    }, []);

    const triggerFloating = useCallback(() => {
        const step = stepRef.current + 1;
        stepRef.current = step;
        let idx = Math.floor(Math.random() * colorPool.length);
        if (colorPool.length > 1 && idx === colorIdxRef.current) idx = (idx + 1) % colorPool.length;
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
            Animated.timing(floatAnim, { toValue: 1, duration: 620, useNativeDriver: true }).start();
        });
    }, [colorPool, floatAnim]);

    const handleIncrement = useCallback(() => {
        const next = count + 1;
        if (next >= targetCount) {
            setCount(0);
            setCompletedRounds(r => r + 1);
            setTotalMalas(m => m + 1);
        } else {
            setCount(next);
        }
        triggerFloating();
        if (soundEnabled && ttsRef.current) {
            try { ttsRef.current.stop?.(true); ttsRef.current.speak(spokenNaam); } catch { }
        }
        if (vibrationEnabled) startJapVibration();
        else stopJapVibration();
    }, [count, targetCount, triggerFloating, soundEnabled, vibrationEnabled, spokenNaam]);

    const handleDecrement = useCallback(() => {
        if (count > 0) return setCount(count - 1);
        if (completedRounds > 0) {
            setCompletedRounds(r => Math.max(0, r - 1));
            setTotalMalas(m => Math.max(0, m - 1));
            setCount(Math.max(0, targetCount - 1));
        }
    }, [count, completedRounds, targetCount]);

    const handleReset = useCallback(() => {
        setCount(0);
        setCompletedRounds(0);
        setTotalMalas(0);
    }, []);

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) navigation.goBack();
        else (navigation as { navigate: (n: string) => void }).navigate('HomeTab');
    }, [navigation]);

    const handleOpenSettings = useCallback(() => {
        (navigation as { navigate: (n: string) => void }).navigate('Settings');
    }, [navigation]);

    const handleToggleVibration = useCallback(() => {
        setVibrationEnabled(prev => {
            const next = !prev;
            if (!next) stopJapVibration();
            return next;
        });
    }, []);

    const animatedTranslateY = useMemo(() => floatAnim.interpolate({ inputRange: [0, 1], outputRange: [burst.startY, burst.endY] }), [floatAnim, burst.startY, burst.endY]);
    const animatedOpacity = useMemo(() => floatAnim.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 0.9, 0] }), [floatAnim]);
    const animatedScale = useMemo(() => floatAnim.interpolate({ inputRange: [0, 0.22, 1], outputRange: [0.88, 1.08, 0.96] }), [floatAnim]);

    return {
        mode, setMode, count, targetCount, completedRounds, totalMalas, TOTAL_BEADS,
        soundEnabled, setSoundEnabled, vibrationEnabled, burst,
        animatedOpacity, animatedTranslateY, animatedScale,
        handleIncrement, handleDecrement, handleReset, handleBackPress, handleOpenSettings, handleToggleVibration,
    };
};