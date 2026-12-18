import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Vibration, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import AppHeader from '@/components/AppHeader/AppHeader';
import ModeTabBar from '@/components/ModeTabBar/ModeTabBar';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import MalaRing from '@/components/MalaRing/MalaRing';
import MalaModeSection from '@/components/MalaModeSection/MalaModeSection';
import JapStatsRow from '@/components/JapStatsRow/JapStatsRow';
import CircularStepButton from '@/components/CircularStepButton/CircularStepButton';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import {
    JapModeTabKey,
    MalaRingProps,
    ModeTabItem,
    SoundVibrationPrefs,
    StreakProgressSnapshot,
} from '@/navigation/types';
import { loadMalaProgress, saveMalaProgress } from '@/utils/malaStorage';
import {
    getTodayDateKey,
    loadSavedDailyGoal,
    SOUND_VIBRATION_SETTINGS_KEY,
} from '@/utils/malaStreakSync';
import { useJapCounterLogic } from '@/hooks/useJapCounterLogic';
import useJapCounterStyles from './styles';

const DEFAULT_GOAL = 108;
const BEADS_PER_MALA = 108;
const MALA_VIBRATION_PATTERN = [0, 300, 100, 300];
const STREAK_SYNC_DEBOUNCE_MS = 250;

type JapCounterProps = {
    lang?: string;
};

const loadMalaCompleteVibrationPref = async (): Promise<boolean> => {
    try {
        const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
        if (!raw) return true;
        const parsed = JSON.parse(raw) as SoundVibrationPrefs;
        return typeof parsed.malaCompleteVibration === 'boolean'
            ? parsed.malaCompleteVibration
            : true;
    } catch {
        return true;
    }
};

const syncJapStreakWithActivity = async (
    nextCount: number,
    nextTotalMalas: number,
    nextTargetCount: number,
    nextCompletedRounds: number,
): Promise<void> => {
    try {
        const stored = (await loadMalaProgress()) as StreakProgressSnapshot;
        const todayKey = getTodayDateKey();
        const prevStreak = stored.streakDays ?? 0;
        const nextStreak =
            stored.lastJapDate === todayKey
                ? Math.max(prevStreak, 1)
                : prevStreak + 1;

        await saveMalaProgress({
            ...stored,
            count: nextCount,
            targetCount: nextTargetCount > 0 ? nextTargetCount : DEFAULT_GOAL,
            completedRounds: nextCompletedRounds,
            totalMalas: Math.max(stored.totalMalas ?? 0, nextTotalMalas),
            streakDays: nextStreak,
            bestStreakDays: Math.max(stored.bestStreakDays ?? prevStreak, nextStreak),
            lastJapDate: todayKey,
            updatedAt: Date.now(),
        });
    } catch {
        // Ignore streak sync errors
    }
};

const JapCounter: React.FC<JapCounterProps> = ({ lang }) => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const [currentLang, setCurrentLang] = useState<string>(
        () => lang || i18n.resolvedLanguage || i18n.language || 'hi',
    );
    const language = lang || currentLang;

    const langRef = useRef(language);
    langRef.current = language;

    useEffect(() => {
        const syncLang = (lng?: string) => {
            const next =
                lang || lng || i18n.resolvedLanguage || i18n.language || 'hi';
            if (langRef.current !== next) {
                langRef.current = next;
                setCurrentLang(next);
            }
        };
        i18n.on('languageChanged', syncLang);
        return () => {
            i18n.off('languageChanged', syncLang);
        };
    }, [i18n, lang]);

    const [savedGoal, setSavedGoal] = useState<number | null>(null);
    const malaCompleteVibrationRef = useRef(true);
    const streakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const styles = useJapCounterStyles(palette, language);
    const logic = useJapCounterLogic(palette, language);
    const {
        mode,
        handleSelectMode,
        count,
        targetCount,
        completedRounds,
        totalMalas,
        TOTAL_BEADS,
        soundEnabled,
        handleToggleSound,
        vibrationEnabled,
        handleToggleVibration,
        isAutoRunning,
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
    } = logic;

    const effectiveTargetCount =
        typeof savedGoal === 'number' && savedGoal > 0
            ? savedGoal
            : targetCount > 0
                ? targetCount
                : DEFAULT_GOAL;

    const automaticActive = mode === 'automatic';

    const [localCount, setLocalCount] = useState(count);
    const [localMalas, setLocalMalas] = useState(totalMalas);
    const [localRounds, setLocalRounds] = useState(completedRounds);
    const hydratedRef = useRef(false);
    const prevAutoCountRef = useRef(count);

    const scheduleStreakSync = useCallback(
        (c: number, m: number, target: number, r: number) => {
            if (streakTimerRef.current) {
                clearTimeout(streakTimerRef.current);
            }
            streakTimerRef.current = setTimeout(() => {
                streakTimerRef.current = null;
                if (isMountedRef.current) {
                    void syncJapStreakWithActivity(c, m, target, r);
                }
            }, STREAK_SYNC_DEBOUNCE_MS);
        },
        [],
    );

    useFocusEffect(
        useCallback(() => {
            let active = true;
            void Promise.all([
                loadSavedDailyGoal(),
                loadMalaCompleteVibrationPref(),
            ]).then(([goal, vib]) => {
                if (!active) return;
                setSavedGoal(goal === BEADS_PER_MALA ? null : goal);
                malaCompleteVibrationRef.current = vib;
            });

            return () => {
                active = false;
                pauseAutoJap();
                Vibration.cancel();
                if (streakTimerRef.current) {
                    clearTimeout(streakTimerRef.current);
                    streakTimerRef.current = null;
                }
            };
        }, [pauseAutoJap]),
    );

    useEffect(() => {
        if (
            !hydratedRef.current &&
            (count > 0 || totalMalas > 0 || completedRounds > 0)
        ) {
            hydratedRef.current = true;
            const safeInit = count >= effectiveTargetCount ? 0 : count;
            setLocalCount(safeInit);
            setLocalMalas(totalMalas);
            setLocalRounds(Math.floor(safeInit / BEADS_PER_MALA));
        }
    }, [count, totalMalas, completedRounds, effectiveTargetCount]);

    useEffect(() => {
        if (localCount >= effectiveTargetCount) {
            setLocalCount(0);
            setLocalRounds(0);
        }
    }, [localCount, effectiveTargetCount]);

    useEffect(() => {
        if (!automaticActive || !isAutoRunning) {
            prevAutoCountRef.current = count;
            return;
        }
        if (count === prevAutoCountRef.current) return;

        const prevCount = prevAutoCountRef.current;
        prevAutoCountRef.current = count;

        if (
            count > 0 &&
            count % BEADS_PER_MALA === 0 &&
            count !== prevCount &&
            vibrationEnabled &&
            malaCompleteVibrationRef.current
        ) {
            Vibration.vibrate(MALA_VIBRATION_PATTERN);
        }

        const safeAutoCount = count >= effectiveTargetCount ? 0 : count;
        setLocalCount(safeAutoCount);
        setLocalMalas(totalMalas);
        setLocalRounds(completedRounds);
        scheduleStreakSync(
            safeAutoCount,
            totalMalas,
            effectiveTargetCount,
            completedRounds,
        );
    }, [
        automaticActive,
        isAutoRunning,
        count,
        totalMalas,
        completedRounds,
        effectiveTargetCount,
        vibrationEnabled,
        scheduleStreakSync,
    ]);

    const stateRef = useRef({
        count: localCount,
        malas: localMalas,
        rounds: localRounds,
        target: effectiveTargetCount,
    });
    stateRef.current = {
        count: localCount,
        malas: localMalas,
        rounds: localRounds,
        target: effectiveTargetCount,
    };

    const onStepIncrement = useCallback(() => {
        hydratedRef.current = true;
        const {
            count: curr,
            malas: currMalas,
            rounds: currRounds,
            target,
        } = stateRef.current;
        const safeTarget = target > 0 ? target : DEFAULT_GOAL;
        const rawNext = curr + 1;
        const completedOneMala = rawNext % BEADS_PER_MALA === 0;
        const reachedGoal = rawNext >= safeTarget;

        const nextCount = reachedGoal ? 0 : rawNext;
        const nextRounds = reachedGoal
            ? 0
            : completedOneMala
                ? currRounds + 1
                : currRounds;
        const nextMalas = completedOneMala ? currMalas + 1 : currMalas;

        setLocalCount(nextCount);
        setLocalMalas(nextMalas);
        setLocalRounds(nextRounds);
        handleIncrement();

        if (
            completedOneMala &&
            vibrationEnabled &&
            malaCompleteVibrationRef.current
        ) {
            Vibration.vibrate(MALA_VIBRATION_PATTERN);
        }
        scheduleStreakSync(nextCount, nextMalas, safeTarget, nextRounds);
    }, [handleIncrement, vibrationEnabled, scheduleStreakSync]);

    const onStepDecrement = useCallback(() => {
        hydratedRef.current = true;
        const { count: curr, malas: currMalas, target } = stateRef.current;
        const nextCount = Math.max(0, curr - 1);
        const nextRounds = Math.floor(nextCount / BEADS_PER_MALA);

        setLocalCount(nextCount);
        setLocalRounds(nextRounds);
        handleDecrement();
        scheduleStreakSync(nextCount, currMalas, target, nextRounds);
    }, [handleDecrement, scheduleStreakSync]);

    const onResetPress = useCallback(() => {
        hydratedRef.current = true;
        const target = stateRef.current.target;
        setLocalCount(0);
        setLocalMalas(0);
        setLocalRounds(0);
        handleReset();
        scheduleStreakSync(0, 0, target, 0);
    }, [handleReset, scheduleStreakSync]);

    const handleChangeTab = useCallback(
        (key: JapModeTabKey) => {
            if (key === 'manual' && isAutoRunning) pauseAutoJap();
            handleSelectMode(key);
        },
        [handleSelectMode, isAutoRunning, pauseAutoJap],
    );

    const tabs = useMemo<ReadonlyArray<ModeTabItem>>(
        () => [
            { key: 'manual', label: t('japCounter.manual', { lng: language }) },
            {
                key: 'automatic',
                label: t('japCounter.automatic', { lng: language }),
            },
        ],
        [t, language],
    );

    const displayedCount = automaticActive
        ? count >= effectiveTargetCount
            ? 0
            : count
        : localCount;
    const displayedTotalMalas = automaticActive ? totalMalas : localMalas;
    const displayedRounds = automaticActive ? completedRounds : localRounds;

    const ringHintText = !automaticActive
        ? t('japCounter.manualStepHint', {
            lng: language,
            defaultValue: 'Count with + / −',
        })
        : isAutoRunning
            ? t('japCounter.autoRunningHint', {
                lng: language,
                defaultValue: 'Auto jap running...',
            })
            : t('japCounter.autoPausedHint', {
                lng: language,
                defaultValue: 'Auto jap paused',
            });

    const radhaAccentText = t('japCounter.radhaAccent', { lng: language });
    const floatingText = t('japCounter.floatingNaam', { lng: language });
    const onPressRing = !automaticActive ? onStepIncrement : undefined;
    const burstValue = burst ?? 0;

    const ringProps: MalaRingProps = useMemo(
        () => ({
            palette,
            language,
            count: displayedCount,
            targetCount: effectiveTargetCount,
            totalBeads: TOTAL_BEADS,
            isMalaTapEnabled: !automaticActive,
            radhaAccentText,
            hintText: ringHintText,
            floatingText,
            burst: burstValue,
            animatedOpacity,
            animatedTranslateY,
            animatedScale,
            onPressRing,
        }),
        [
            palette,
            language,
            displayedCount,
            effectiveTargetCount,
            TOTAL_BEADS,
            automaticActive,
            radhaAccentText,
            ringHintText,
            floatingText,
            burstValue,
            animatedOpacity,
            animatedTranslateY,
            animatedScale,
            onPressRing,
        ],
    );

    const activeTabKey: JapModeTabKey = automaticActive ? 'automatic' : 'manual';
    const isResetDisabled =
        displayedCount === 0 &&
        displayedRounds === 0 &&
        displayedTotalMalas === 0;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={t('japCounter.title', { lng: language })}
                onBackPress={handleBackPress}
                gradientKey="japCounter"
                theme={theme}
                language={language}
            />
            <ModeTabBar
                tabs={tabs}
                activeTab={activeTabKey}
                theme={theme}
                language={language}
                onChangeTab={handleChangeTab}
            />
            <View style={styles.scrollContent}>
                {!automaticActive ? (
                    <View style={styles.modeSection}>
                        <View style={styles.manualRow}>
                            <CircularStepButton
                                palette={palette}
                                language={language}
                                symbol="−"
                                onPress={onStepDecrement}
                            />
                            <MalaRing {...ringProps} />
                            <CircularStepButton
                                palette={palette}
                                language={language}
                                symbol="+"
                                onPress={onStepIncrement}
                            />
                        </View>
                        <JapStatsRow
                            palette={palette}
                            language={language}
                            count={displayedCount}
                            completedRounds={displayedRounds}
                            totalMalas={displayedTotalMalas}
                        />
                        <PrimaryButton
                            title={t('japCounter.reset', { lng: language })}
                            onPress={onResetPress}
                            disabled={isResetDisabled}
                            buttonStyle={styles.resetButton}
                            textStyle={styles.resetButtonText}
                        />
                    </View>
                ) : (
                    <View style={styles.modeSection}>
                        <MalaModeSection
                            palette={palette}
                            language={language}
                            mantraLabel={t('japCounter.defaultMantra', { lng: language })}
                            soundEnabled={soundEnabled}
                            vibrationEnabled={vibrationEnabled}
                            ringProps={ringProps}
                            onOpenSettings={handleOpenSettings}
                            onToggleSound={handleToggleSound}
                            onToggleVibration={handleToggleVibration}
                        />
                        <PrimaryButton
                            title={
                                isAutoRunning
                                    ? t('japCounter.pause', { lng: language, defaultValue: 'Pause' })
                                    : t('japCounter.resume', { lng: language, defaultValue: 'Resume' })
                            }
                            onPress={isAutoRunning ? pauseAutoJap : resumeAutoJap}
                            buttonStyle={styles.resetButton}
                            textStyle={styles.resetButtonText}
                        />
                    </View>
                )}
            </View>
        </View>
    );
};

export default memo(JapCounter);