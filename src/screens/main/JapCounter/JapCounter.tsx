import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useColorScheme, View } from 'react-native';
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
    CounterMode,
    JapModeTabKey,
    LocalizedMap,
    MalaRingProps,
    ModeTabItem,
    StreakProgressSnapshot,
} from '@/navigation/types';
import { loadMalaProgress, saveMalaProgress } from '@/utils/malaStorage';
import { useJapCounterLogic } from './useJapCounterLogic';
import useJapCounterStyles from './styles';

const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';
const DEFAULT_GOAL = 108;
const BEADS_PER_MALA = 108;

const isAutomaticMode = (mode: CounterMode): boolean => mode === 'automatic';

const pickByLang = (baseLang: string, map: LocalizedMap): string => {
    switch (baseLang) {
        case 'en':
            return map.en;
        case 'mr':
            return map.mr;
        case 'gu':
            return map.gu;
        case 'bn':
            return map.bn;
        case 'ta':
            return map.ta;
        case 'hi':
        default:
            return map.hi;
    }
};

const getTodayDateKey = (date = new Date()): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const parsePositiveGoal = (raw: string | null): number | null => {
    if (!raw) {
        return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
};

const loadSavedGoal = async (): Promise<number | null> => {
    try {
        const raw = await AsyncStorage.getItem(GOAL_STORAGE_KEY);
        return parsePositiveGoal(raw);
    } catch {
        return null;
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
        const prevBest = stored.bestStreakDays ?? prevStreak;

        const nextStreak =
            stored.lastJapDate === todayKey
                ? Math.max(prevStreak, 1)
                : prevStreak + 1;
        const nextBest = Math.max(prevBest, nextStreak);

        const updated: StreakProgressSnapshot = {
            ...stored,
            count: nextCount,
            targetCount: nextTargetCount > 0 ? nextTargetCount : DEFAULT_GOAL,
            completedRounds: nextCompletedRounds,
            totalMalas: Math.max(stored.totalMalas ?? 0, nextTotalMalas),
            streakDays: nextStreak,
            bestStreakDays: nextBest,
            lastJapDate: todayKey,
            updatedAt: Date.now(),
        };

        await saveMalaProgress(updated);
    } catch {
        // Ignore streak sync errors
    }
};

const JapCounter: React.FC = () => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const [language, setLanguage] = useState<string>(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );
    const [savedGoal, setSavedGoal] = useState<number | null>(null);

    useEffect(() => {
        const syncLanguage = (lng?: string) => {
            setLanguage(lng || i18n.resolvedLanguage || i18n.language || 'hi');
        };

        syncLanguage();
        i18n.on('languageChanged', syncLanguage);

        return () => {
            i18n.off('languageChanged', syncLanguage);
        };
    }, [i18n]);

    const refreshGoal = useCallback(async () => {
        const goal = await loadSavedGoal();
        setSavedGoal(goal);
    }, []);

    useFocusEffect(
        useCallback(() => {
            void refreshGoal();
        }, [refreshGoal]),
    );

    const baseLang = useMemo(
        () => (language || 'hi').split('-')[0].toLowerCase(),
        [language],
    );

    const getText = useCallback(
        (key: string, map: LocalizedMap): string => {
            const fallback = pickByLang(baseLang, map);
            const translated = t(key, {
                lng: language,
                defaultValue: fallback,
            });

            if (
                baseLang !== 'hi' &&
                map.hi &&
                translated === map.hi &&
                fallback !== map.hi
            ) {
                return fallback;
            }

            return translated || fallback;
        },
        [t, language, baseLang],
    );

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

    const automaticActive = isAutomaticMode(mode);

    const [localCount, setLocalCount] = useState<number>(count);
    const [localMalas, setLocalMalas] = useState<number>(totalMalas);
    const [localRounds, setLocalRounds] = useState<number>(completedRounds);
    const hasHydratedLocalRef = useRef<boolean>(false);

    useEffect(() => {
        if (
            !hasHydratedLocalRef.current &&
            (count > 0 || totalMalas > 0 || completedRounds > 0)
        ) {
            hasHydratedLocalRef.current = true;
            const safeInit = count >= effectiveTargetCount ? 0 : count;
            setLocalCount(safeInit);
            setLocalMalas(totalMalas);
            setLocalRounds(Math.floor(safeInit / BEADS_PER_MALA));
        }
    }, [count, totalMalas, completedRounds, effectiveTargetCount]);

    useEffect(() => {
        setLocalCount(prev => {
            const next = prev >= effectiveTargetCount ? 0 : prev;
            setLocalRounds(Math.floor(next / BEADS_PER_MALA));
            return next;
        });
    }, [effectiveTargetCount]);

    useEffect(() => {
        if (automaticActive) {
            const safeAutoCount = count >= effectiveTargetCount ? 0 : count;
            setLocalCount(safeAutoCount);
            setLocalMalas(totalMalas);
            setLocalRounds(completedRounds);
        }
    }, [automaticActive, count, totalMalas, completedRounds, effectiveTargetCount]);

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
        hasHydratedLocalRef.current = true;
        const {
            count: currCount,
            malas: currMalas,
            rounds: currRounds,
            target,
        } = stateRef.current;

        const safeTarget = target > 0 ? target : DEFAULT_GOAL;
        const rawNext = currCount + 1;
        const completedOneMala = rawNext % BEADS_PER_MALA === 0;
        const reachedDailyGoal = rawNext >= safeTarget;

        const nextCount = reachedDailyGoal ? 0 : rawNext;
        const nextRounds = reachedDailyGoal
            ? 0
            : completedOneMala
                ? currRounds + 1
                : currRounds;
        const nextMalas = completedOneMala ? currMalas + 1 : currMalas;

        stateRef.current = {
            count: nextCount,
            malas: nextMalas,
            rounds: nextRounds,
            target: safeTarget,
        };

        setLocalCount(nextCount);
        setLocalMalas(nextMalas);
        setLocalRounds(nextRounds);

        handleIncrement();
        void syncJapStreakWithActivity(
            nextCount,
            nextMalas,
            safeTarget,
            nextRounds,
        );
    }, [handleIncrement]);

    const onStepDecrement = useCallback(() => {
        hasHydratedLocalRef.current = true;
        const { count: currCount, malas: currMalas, target } = stateRef.current;
        const nextCount = Math.max(0, currCount - 1);
        const nextRounds = Math.floor(nextCount / BEADS_PER_MALA);

        stateRef.current = {
            ...stateRef.current,
            count: nextCount,
            rounds: nextRounds,
        };

        setLocalCount(nextCount);
        setLocalRounds(nextRounds);
        handleDecrement();
        void syncJapStreakWithActivity(
            nextCount,
            currMalas,
            target,
            nextRounds,
        );
    }, [handleDecrement]);

    const onResetPress = useCallback(() => {
        hasHydratedLocalRef.current = true;
        const target = stateRef.current.target;
        stateRef.current = {
            count: 0,
            malas: 0,
            rounds: 0,
            target,
        };
        setLocalCount(0);
        setLocalMalas(0);
        setLocalRounds(0);
        handleReset();
        void syncJapStreakWithActivity(0, 0, target, 0);
    }, [handleReset]);

    const prevAutoCountRef = useRef<number>(count);
    useEffect(() => {
        if (!automaticActive || !isAutoRunning) {
            prevAutoCountRef.current = count;
            return;
        }
        if (count !== prevAutoCountRef.current) {
            prevAutoCountRef.current = count;
            const safeAutoCount = count >= effectiveTargetCount ? 0 : count;
            setLocalCount(safeAutoCount);
            setLocalMalas(totalMalas);
            setLocalRounds(completedRounds);
            void syncJapStreakWithActivity(
                safeAutoCount,
                totalMalas,
                effectiveTargetCount,
                completedRounds,
            );
        }
    }, [
        automaticActive,
        isAutoRunning,
        count,
        totalMalas,
        completedRounds,
        effectiveTargetCount,
    ]);

    const handleAutoActionPress = useCallback(() => {
        if (isAutoRunning) {
            pauseAutoJap();
        } else {
            resumeAutoJap();
        }
    }, [isAutoRunning, pauseAutoJap, resumeAutoJap]);

    const tabs = useMemo<ReadonlyArray<ModeTabItem>>(
        () => [
            {
                key: 'manual',
                label: getText('japCounter.manual', {
                    hi: 'मैनुअल',
                    en: 'Manual',
                    mr: 'मॅन्युअल',
                    gu: 'મેન્યુઅલ',
                    bn: 'ম্যানুয়াল',
                    ta: 'கையேடு',
                }),
            },
            {
                key: 'automatic',
                label: getText('japCounter.automatic', {
                    hi: 'ऑटोमैटिक',
                    en: 'Automatic',
                    mr: 'ऑटोमॅटिक',
                    gu: 'ઓટોમેટિક',
                    bn: 'অটোমেটিক',
                    ta: 'தானியங்கி',
                }),
            },
        ],
        [getText],
    );

    const activeTabKey: JapModeTabKey = automaticActive ? 'automatic' : 'manual';

    const headerTitle = getText('japCounter.title', {
        hi: 'जप काउंटर',
        en: 'Jap Counter',
        mr: 'जप काउंटर',
        gu: 'જપ કાઉન્ટર',
        bn: 'জপ কাউন্টার',
        ta: 'ஜெப கவுண்டர்',
    });

    const ringHintText = useMemo(() => {
        if (!automaticActive) {
            return getText('japCounter.manualStepHint', {
                hi: '+ / − से गिनें',
                en: 'Count with + / −',
                mr: '+ / − ने मोजा',
                gu: '+ / − થી ગણો',
                bn: '+ / − দিয়ে গুনুন',
                ta: '+ / − கொண்டு எண்ணவும்',
            });
        }
        return isAutoRunning
            ? getText('japCounter.autoRunningHint', {
                hi: 'ऑटो जप जारी है...',
                en: 'Auto jap running...',
                mr: 'ऑटो जप सुरू आहे...',
                gu: 'ઓટો જપ ચાલુ છે...',
                bn: 'অটো জপ চলছে...',
                ta: 'ஆட்டோ ஜெபம் நடக்கிறது...',
            })
            : getText('japCounter.autoPausedHint', {
                hi: 'ऑटो जप रुका हुआ है',
                en: 'Auto jap is paused',
                mr: 'ऑटो जप थांबला आहे',
                gu: 'ઓટો જપ બંધ છે',
                bn: 'অটো জপ বন্ধ আছে',
                ta: 'ஆட்டோ ஜெபம் நிறுத்தப்பட்டுள்ளது',
            });
    }, [automaticActive, isAutoRunning, getText]);

    const resetLabel = getText('japCounter.reset', {
        hi: 'रीसेट',
        en: 'Reset',
        mr: 'रीसेट',
        gu: 'રીસેટ',
        bn: 'রিসেট',
        ta: 'மீட்டமை',
    });

    const autoActionLabel = isAutoRunning
        ? getText('japCounter.pause', {
            hi: 'रोकें',
            en: 'Pause',
            mr: 'थांबवा',
            gu: 'રોકો',
            bn: 'বিরতি দিন',
            ta: 'நிறுத்து',
        })
        : getText('japCounter.resume', {
            hi: 'फिर शुरू करें',
            en: 'Resume',
            mr: 'पुन्हा सुरू करा',
            gu: 'ફરી શરૂ કરો',
            bn: 'আবার শুরু করুন',
            ta: 'மீண்டும் தொடங்கு',
        });

    const defaultMantraLabel = getText('japCounter.defaultMantra', {
        hi: 'राधा',
        en: 'Radha',
        mr: 'राधा',
        gu: 'રાધા',
        bn: 'রাধে',
        ta: 'ராதா',
    });

    const handleChangeTab = useCallback(
        (key: JapModeTabKey) => {
            if (key === 'manual' || key === 'automatic') {
                handleSelectMode(key);
            }
        },
        [handleSelectMode],
    );

    const displayedCount = automaticActive
        ? count >= effectiveTargetCount
            ? 0
            : count
        : localCount;
    const displayedTotalMalas = automaticActive ? totalMalas : localMalas;
    const displayedRounds = automaticActive ? completedRounds : localRounds;

    const ringProps: MalaRingProps = useMemo(
        () => ({
            palette,
            language,
            count: displayedCount,
            targetCount: effectiveTargetCount,
            totalBeads: TOTAL_BEADS,
            isMalaTapEnabled: !automaticActive,
            radhaAccentText: getText('japCounter.radhaAccent', {
                hi: 'राधे राधे',
                en: 'Radhe Radhe',
                mr: 'राधे राधे',
                gu: 'રાધે રાધે',
                bn: 'রাধে রাধে',
                ta: 'ராதே ராதே',
            }),
            hintText: ringHintText,
            floatingText: getText('japCounter.floatingNaam', {
                hi: 'राधा',
                en: 'Radha',
                mr: 'राधा',
                gu: 'રાધા',
                bn: 'রাধে',
                ta: 'ராதா',
            }),
            burst: burst ?? 0,
            animatedOpacity,
            animatedTranslateY,
            animatedScale,
            onPressRing: !automaticActive ? onStepIncrement : undefined,
        }),
        [
            palette,
            language,
            displayedCount,
            effectiveTargetCount,
            TOTAL_BEADS,
            automaticActive,
            getText,
            ringHintText,
            burst,
            animatedOpacity,
            animatedTranslateY,
            animatedScale,
            onStepIncrement,
        ],
    );

    const isResetDisabled =
        displayedCount === 0 && displayedRounds === 0 && displayedTotalMalas === 0;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={headerTitle}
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
                            title={resetLabel}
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
                            mantraLabel={defaultMantraLabel}
                            soundEnabled={soundEnabled}
                            vibrationEnabled={vibrationEnabled}
                            ringProps={ringProps}
                            onOpenSettings={handleOpenSettings}
                            onToggleSound={handleToggleSound}
                            onToggleVibration={handleToggleVibration}
                        />
                        <PrimaryButton
                            title={autoActionLabel}
                            onPress={handleAutoActionPress}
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