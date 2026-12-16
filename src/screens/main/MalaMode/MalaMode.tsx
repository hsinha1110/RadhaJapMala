import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Animated, Text, View, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import useMalaModeStyles from '@/screens/main/MalaMode/styles';
import {
    DEFAULT_RUDRAKSHA_STATE,
    MALA_BEADS_COUNT,
} from '@/constants/data';
import useMalaTts from './useMalaTts';
import useRudrakshaProgress from '@/hooks/useRudrakshaProgress';
import RudrakshaRing from '@/components/RudrakshaRing/RudrakshaRing';
import MalaStatsRow from '@/components/MalaStatsRow/MalaStatsRow';
import MalaControlsRow from '@/components/MalaControlsRow/MalaControlsRow';
import { startJapVibration, stopJapVibration } from '@/utils/japFeedback';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import { BottomTabParamList } from '@/navigation/types';
import {
    DEFAULT_MANTRA_PROGRESS,
    DEFAULT_MANTRAS,
    getActiveMantra,
    getLocalizedMantraName,
    getMantraProgress,
    MantraItem,
    saveMantraProgress,
} from '@/utils/mantraStorage';
import {
    loadMalaProgress,
    MalaProgressData,
    saveMalaProgress,
} from '@/utils/malaStorage';

const SOUND_VIBRATION_SETTINGS_KEY = '@radha_naam_jap_sound_vibration_v2';
const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';

interface SoundVibrationPrefs {
    ttsEnabled?: boolean;
    beadVibration?: boolean;
    malaCompleteVibration?: boolean;
}

type StreakAwareProgress = MalaProgressData & {
    completedMalas?: number;
    totalJap?: number;
    streakDays?: number;
    bestStreakDays?: number;
    lastJapDate?: string;
};

const ADD_MANTRA_LABELS: Record<string, string> = {
    hi: 'मंत्र जोड़ें',
    en: 'Add Mantra',
    mr: 'मंत्र जोडा',
    gu: 'મંત્ર ઉમેરો',
    bn: 'মন্ত্র যোগ করুন',
    ta: 'மந்திரத்தைச் சேர்க்கவும்',
};

const DEFAULT_RADHE_LABELS: Record<string, string> = {
    hi: 'राधे राधे',
    en: 'Radhe Radhe',
    mr: 'राधे राधे',
    gu: 'રાધે રાધે',
    bn: 'রাধে রাধে',
    ta: 'ராதே ராதே',
};

const getTodayDateKey = (date = new Date()): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const loadSavedDailyGoal = async (): Promise<number> => {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);
        if (!raw) {
            return MALA_BEADS_COUNT;
        }
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed > 0
            ? Math.floor(parsed)
            : MALA_BEADS_COUNT;
    } catch {
        return MALA_BEADS_COUNT;
    }
};

const syncMalaStreakWithActivity = async (
    nextCount: number,
    nextCompletedMalas: number,
    nextTotalJap: number,
    hasActivity: boolean,
    dailyGoal?: number,
): Promise<void> => {
    try {
        const stored = (await loadMalaProgress()) as StreakAwareProgress;
        const resolvedGoal =
            typeof dailyGoal === 'number' && dailyGoal > 0
                ? dailyGoal
                : stored.targetCount > 0
                    ? stored.targetCount
                    : MALA_BEADS_COUNT;

        const todayKey = getTodayDateKey();
        const prevStreak = stored.streakDays ?? 0;
        const prevBest = stored.bestStreakDays ?? prevStreak;

        let nextStreak = prevStreak;
        let nextLastDate = stored.lastJapDate ?? todayKey;

        if (hasActivity) {
            if (stored.lastJapDate === todayKey) {
                nextStreak = Math.max(prevStreak, 1);
            } else {
                nextStreak = prevStreak + 1;
                nextLastDate = todayKey;
            }
        }

        const nextBest = Math.max(prevBest, nextStreak);
        const updated: StreakAwareProgress = {
            ...stored,
            count: nextCount,
            targetCount: resolvedGoal,
            completedMalas: nextCompletedMalas,
            totalMalas: nextCompletedMalas,
            totalJap: nextTotalJap,
            streakDays: nextStreak,
            bestStreakDays: nextBest,
            lastJapDate: nextLastDate,
            updatedAt: Date.now(),
        };

        await saveMalaProgress(updated);
    } catch {
        // Ignore streak persistence errors
    }
};

const MalaMode: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const [currentLang, setCurrentLang] = useState<string>(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );
    const [activeMantra, setActiveMantra] = useState<MantraItem | null>(null);
    const [isMantraReady, setIsMantraReady] = useState<boolean>(false);
    const [dailyGoal, setDailyGoal] = useState<number>(MALA_BEADS_COUNT);

    useEffect(() => {
        const syncLang = (lng?: string) => {
            setCurrentLang(lng || i18n.resolvedLanguage || i18n.language || 'hi');
        };

        syncLang();
        i18n.on('languageChanged', syncLang);

        return () => {
            i18n.off('languageChanged', syncLang);
        };
    }, [i18n]);

    const baseLang = (currentLang || 'hi').split('-')[0].toLowerCase();
    const isEn = baseLang === 'en';
    const styles = useMalaModeStyles(palette, currentLang);

    const [count, setCount] = useState<number>(DEFAULT_RUDRAKSHA_STATE.count);
    const [completedMalas, setCompletedMalas] = useState<number>(
        DEFAULT_RUDRAKSHA_STATE.completedMalas,
    );
    const [totalJap, setTotalJap] = useState<number>(
        DEFAULT_RUDRAKSHA_STATE.totalJap,
    );
    const [soundEnabled, setSoundEnabled] = useState<boolean>(
        DEFAULT_RUDRAKSHA_STATE.soundEnabled,
    );
    const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(
        DEFAULT_RUDRAKSHA_STATE.vibrationEnabled,
    );
    const [burstKey, setBurstKey] = useState<number>(0);

    const malaCompleteVibrationRef = useRef<boolean>(true);
    const animOpacity = useRef(new Animated.Value(0)).current;
    const animTranslateY = useRef(new Animated.Value(0)).current;
    const animScale = useRef(new Animated.Value(0.9)).current;
    const completionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    const { speakNaam, stopSpeaking, refreshTtsPref } = useMalaTts(currentLang);

    const syncDailyGoal = useCallback(async () => {
        const goal = await loadSavedDailyGoal();
        setDailyGoal(goal);
    }, []);

    const syncSoundVibrationFromSettings = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
            if (!raw) {
                return;
            }
            const parsed = JSON.parse(raw) as SoundVibrationPrefs;
            if (typeof parsed.ttsEnabled === 'boolean') {
                setSoundEnabled(parsed.ttsEnabled);
                if (!parsed.ttsEnabled) {
                    stopSpeaking();
                }
            }
            if (typeof parsed.beadVibration === 'boolean') {
                setVibrationEnabled(parsed.beadVibration);
                if (!parsed.beadVibration) {
                    stopJapVibration();
                }
            }
            if (typeof parsed.malaCompleteVibration === 'boolean') {
                malaCompleteVibrationRef.current = parsed.malaCompleteVibration;
            }
        } catch {
            // Ignore sound/vibration preference read errors
        }
    }, [stopSpeaking]);

    const persistSoundVibrationPatch = useCallback(
        async (patch: SoundVibrationPrefs) => {
            try {
                const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
                const current: SoundVibrationPrefs = raw ? JSON.parse(raw) : {};
                await AsyncStorage.setItem(
                    SOUND_VIBRATION_SETTINGS_KEY,
                    JSON.stringify({ ...current, ...patch }),
                );
            } catch {
                // Ignore sound/vibration preference write errors
            }
        },
        [],
    );

    const localizedDefaultLabel = useMemo(() => {
        const fallback =
            DEFAULT_RADHE_LABELS[baseLang] ?? DEFAULT_RADHE_LABELS.hi;
        if (i18n.exists('japCounter.defaultMantra', { lng: currentLang })) {
            const translated = t('japCounter.defaultMantra', {
                lng: currentLang,
                defaultValue: fallback,
            });
            if (translated && translated !== 'japCounter.defaultMantra') {
                return translated;
            }
        }
        return fallback;
    }, [t, i18n, currentLang, baseLang]);

    const resolvedMantraName = useMemo(() => {
        if (!activeMantra) {
            return localizedDefaultLabel;
        }
        if (activeMantra.isCustom) {
            return activeMantra.name?.trim() || localizedDefaultLabel;
        }
        const matchedDefault = DEFAULT_MANTRAS.find(
            d => d.id === activeMantra.id,
        );
        const sourceItem = matchedDefault
            ? { ...matchedDefault, ...activeMantra }
            : activeMantra;
        return (
            getLocalizedMantraName(sourceItem, currentLang) ||
            localizedDefaultLabel
        );
    }, [activeMantra, currentLang, localizedDefaultLabel]);

    const activeMantraKey = useMemo(() => {
        return activeMantra?.id ? activeMantra.id : 'default::radhe-radhe';
    }, [activeMantra?.id]);

    const currentMantraKeyRef = useRef<string>(activeMantraKey);
    const latestProgressRef = useRef({ count, completedMalas, totalJap });
    latestProgressRef.current = { count, completedMalas, totalJap };

    const syncMantraAndProgress = useCallback(async () => {
        const prevKey = currentMantraKeyRef.current;
        if (prevKey) {
            await saveMantraProgress(prevKey, latestProgressRef.current);
        }

        const savedMantra = await getActiveMantra();
        setActiveMantra(savedMantra);

        const nextKey = savedMantra?.id ? savedMantra.id : 'default::radhe-radhe';
        currentMantraKeyRef.current = nextKey;

        const savedProgress = await getMantraProgress(nextKey);
        setCount(savedProgress.count);
        setCompletedMalas(savedProgress.completedMalas);
        setTotalJap(savedProgress.totalJap);
        setIsMantraReady(true);
    }, []);

    useFocusEffect(
        useCallback(() => {
            let isMounted = true;
            (async () => {
                await Promise.all([
                    syncMantraAndProgress(),
                    syncSoundVibrationFromSettings(),
                    syncDailyGoal(),
                    refreshTtsPref(),
                ]);
                if (!isMounted) {
                    return;
                }
            })();

            return () => {
                isMounted = false;
                void saveMantraProgress(
                    currentMantraKeyRef.current,
                    latestProgressRef.current,
                );
            };
        }, [
            syncMantraAndProgress,
            syncSoundVibrationFromSettings,
            syncDailyGoal,
            refreshTtsPref,
        ]),
    );

    useEffect(() => {
        if (!isMantraReady || !activeMantraKey) {
            return;
        }
        void saveMantraProgress(activeMantraKey, {
            count,
            completedMalas,
            totalJap,
        });
    }, [isMantraReady, activeMantraKey, count, completedMalas, totalJap]);

    const triggerRadhaAnimation = useCallback(() => {
        animOpacity.stopAnimation();
        animTranslateY.stopAnimation();
        animScale.stopAnimation();

        animOpacity.setValue(1);
        animTranslateY.setValue(0);
        animScale.setValue(0.92);
        setBurstKey(k => k + 1);

        Animated.parallel([
            Animated.timing(animTranslateY, {
                toValue: -34,
                duration: 650,
                useNativeDriver: true,
            }),
            Animated.timing(animScale, {
                toValue: 1.08,
                duration: 650,
                useNativeDriver: true,
            }),
            Animated.timing(animOpacity, {
                toValue: 0,
                duration: 650,
                useNativeDriver: true,
            }),
        ]).start();
    }, [animOpacity, animScale, animTranslateY]);

    useEffect(() => {
        return () => {
            stopJapVibration();
            animOpacity.stopAnimation();
            animTranslateY.stopAnimation();
            animScale.stopAnimation();
            if (completionTimeoutRef.current) {
                clearTimeout(completionTimeoutRef.current);
            }
        };
    }, [animOpacity, animScale, animTranslateY]);

    useRudrakshaProgress({
        mantraId: activeMantraKey,
        initialBeads: MALA_BEADS_COUNT,
        count,
    });

    const spokenNaam = resolvedMantraName;
    const floatingNaam = resolvedMantraName;

    const screenStrings = useMemo(() => {
        const langFallbackAddMantra =
            ADD_MANTRA_LABELS[baseLang] ?? ADD_MANTRA_LABELS.hi;
        const hasMalaAddMantra = i18n.exists('malaMode.addMantra', {
            lng: currentLang,
        });
        const hasJapAddMantra = i18n.exists('japCounter.addMantra', {
            lng: currentLang,
        });

        const addMantraLabel = hasMalaAddMantra
            ? t('malaMode.addMantra', {
                lng: currentLang,
                defaultValue: langFallbackAddMantra,
            })
            : hasJapAddMantra
                ? t('japCounter.addMantra', {
                    lng: currentLang,
                    defaultValue: langFallbackAddMantra,
                })
                : langFallbackAddMantra;

        return {
            headerTitle: t('japCounter.malaMode', {
                lng: currentLang,
                defaultValue: isEn ? 'Mala Mode' : 'माला मोड',
            }),
            tapHint: t('malaMode.tapHint', {
                lng: currentLang,
                defaultValue: isEn
                    ? 'Tap on the Rudraksha mala'
                    : 'रुद्राक्ष माला पर टैप करें',
            }),
            belowLabel: resolvedMantraName,
            completedMalas: t('malaMode.completedMalas', {
                lng: currentLang,
                defaultValue: isEn ? 'Completed Malas' : 'पूर्ण माला',
            }),
            totalJap: t('malaMode.totalJap', {
                lng: currentLang,
                defaultValue: isEn ? 'Total Jap' : 'कुल जप',
            }),
            soundLabel: t('malaMode.soundLabel', {
                lng: currentLang,
                defaultValue: isEn ? 'Sound' : 'ध्वनि',
            }),
            vibrationLabel: t('malaMode.vibrationLabel', {
                lng: currentLang,
                defaultValue: isEn ? 'Vibration' : 'वाइब्रेशन',
            }),
            resetLabel: t('japCounter.reset', {
                lng: currentLang,
                defaultValue: isEn ? 'Reset' : 'रीसेट',
            }),
            addMantraLabel,
        };
    }, [
        resolvedMantraName,
        t,
        i18n,
        currentLang,
        baseLang,
        isEn,
    ]);

    const floatingColor = activeMantra?.themeColor || palette.primary;

    const floatingAnimatedStyle = useMemo(
        () => [
            styles.floatingBurstContainer,
            {
                opacity: animOpacity,
                transform: [
                    { translateY: animTranslateY },
                    { scale: animScale },
                ],
            },
        ],
        [styles.floatingBurstContainer, animOpacity, animTranslateY, animScale],
    );

    const floatingTextStyle = useMemo(
        () => [
            styles.floatingBurstText,
            {
                color: floatingColor,
            },
        ],
        [styles.floatingBurstText, floatingColor],
    );

    const handleRudrakshaTap = useCallback(() => {
        const isMalaCompleted = count + 1 >= MALA_BEADS_COUNT;
        const nextCount = isMalaCompleted ? 0 : count + 1;
        const nextCompletedMalas = isMalaCompleted
            ? completedMalas + 1
            : completedMalas;
        const nextTotalJap = totalJap + 1;

        setCount(nextCount);
        setTotalJap(nextTotalJap);
        if (isMalaCompleted) {
            setCompletedMalas(nextCompletedMalas);
        }
        triggerRadhaAnimation();
        void syncMalaStreakWithActivity(
            nextCount,
            nextCompletedMalas,
            nextTotalJap,
            true,
            dailyGoal,
        );

        if (isMalaCompleted) {
            if (vibrationEnabled && malaCompleteVibrationRef.current) {
                startJapVibration();
                if (completionTimeoutRef.current) {
                    clearTimeout(completionTimeoutRef.current);
                }
                completionTimeoutRef.current = setTimeout(() => {
                    startJapVibration();
                }, 140);
            }
        } else if (vibrationEnabled) {
            startJapVibration();
        }

        if (soundEnabled) {
            speakNaam(spokenNaam);
        }
    }, [
        count,
        completedMalas,
        totalJap,
        dailyGoal,
        vibrationEnabled,
        soundEnabled,
        spokenNaam,
        speakNaam,
        triggerRadhaAnimation,
    ]);

    const handleReset = useCallback(() => {
        setCount(DEFAULT_MANTRA_PROGRESS.count);
        setCompletedMalas(DEFAULT_MANTRA_PROGRESS.completedMalas);
        setTotalJap(DEFAULT_MANTRA_PROGRESS.totalJap);
        void saveMantraProgress(activeMantraKey, DEFAULT_MANTRA_PROGRESS);
        void syncMalaStreakWithActivity(0, 0, 0, false, dailyGoal);
        stopSpeaking();
        stopJapVibration();
    }, [activeMantraKey, dailyGoal, stopSpeaking]);

    const handleBackPress = useCallback(() => {
        stopSpeaking();
        stopJapVibration();
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (n: string) => void }).navigate('HomeTab');
        }
    }, [navigation, stopSpeaking]);

    const handleToggleSound = useCallback(() => {
        setSoundEnabled(prev => {
            const next = !prev;
            if (!next) {
                stopSpeaking();
            }
            void persistSoundVibrationPatch({ ttsEnabled: next });
            return next;
        });
    }, [stopSpeaking, persistSoundVibrationPatch]);

    const handleToggleVibration = useCallback(() => {
        setVibrationEnabled(prev => {
            const next = !prev;
            if (!next) {
                stopJapVibration();
            }
            void persistSoundVibrationPatch({ beadVibration: next });
            return next;
        });
    }, [persistSoundVibrationPatch]);

    const isResetDisabled = count === 0 && completedMalas === 0 && totalJap === 0;

    const handleAddMantra = useCallback(() => {
        stopSpeaking();
        stopJapVibration();
        void saveMantraProgress(activeMantraKey, latestProgressRef.current);
        (navigation as { navigate: (name: keyof BottomTabParamList) => void }).navigate(
            'MantrasTab',
        );
    }, [navigation, stopSpeaking, activeMantraKey]);

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={screenStrings.headerTitle}
                onBackPress={handleBackPress}
                gradientKey="japCounter"
                theme={theme}
                language={currentLang}
            />

            <View style={styles.scrollContent}>
                <View style={styles.ringWrapper}>
                    <RudrakshaRing
                        count={count}
                        tapHint={screenStrings.tapHint}
                        belowLabel={screenStrings.belowLabel}
                        palette={palette}
                        styles={styles}
                        onTap={handleRudrakshaTap}
                    />

                    <Animated.View
                        key={burstKey}
                        pointerEvents="none"
                        style={floatingAnimatedStyle}
                    >
                        <Text style={floatingTextStyle}>{floatingNaam}</Text>
                    </Animated.View>
                </View>

                <MalaStatsRow
                    completedMalas={completedMalas}
                    totalJap={totalJap}
                    completedMalasLabel={screenStrings.completedMalas}
                    totalJapLabel={screenStrings.totalJap}
                    styles={styles}
                />

                <MalaControlsRow
                    soundEnabled={soundEnabled}
                    vibrationEnabled={vibrationEnabled}
                    isResetDisabled={isResetDisabled}
                    soundLabel={screenStrings.soundLabel}
                    vibrationLabel={screenStrings.vibrationLabel}
                    resetLabel={screenStrings.resetLabel}
                    palette={palette}
                    styles={styles}
                    onToggleSound={handleToggleSound}
                    onToggleVibration={handleToggleVibration}
                    onReset={handleReset}
                />

                <PrimaryButton
                    title={screenStrings.addMantraLabel}
                    onPress={handleAddMantra}
                    buttonStyle={styles.resetButton}
                    textStyle={styles.resetButtonText}
                />
            </View>
        </View>
    );
};

export default memo(MalaMode);