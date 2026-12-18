
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import { Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    useFocusEffect,
    useNavigation,
} from '@react-navigation/native';

import { useTranslation } from 'react-i18next';

import type { AppColors } from '@/styles/colors';
import type {
    CounterMode,
    FloatingBurst,
    PersistedJapState,
} from '@/navigation/types';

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
const BEADS_PER_MALA = 108;
const PERSIST_DEBOUNCE_MS = 120;
const FLOAT_DURATION_MS = 650;

const SOUND_VIBRATION_SETTINGS_KEY =
    '@radha_naam_jap_sound_vibration_v2';

const GOAL_STORAGE_KEY =
    '@radha_naam_jap_daily_goal_v1';

const DAILY_HISTORY_STORAGE_KEY =
    '@radha_jap_mala:daily_history';

type TimeSlotKey =
    | 'morning'
    | 'afternoon'
    | 'evening'
    | 'night';

interface TimeSlots {
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
}

interface DailyHistoryEntry {
    count: number;
    slots: TimeSlots;
}

type DailyHistoryMap = Record<string, DailyHistoryEntry>;

interface SoundVibrationPrefs {
    ttsEnabled?: boolean;
    beadVibration?: boolean;
    malaCompleteVibration?: boolean;
    morningPuja?: boolean;
    aartiTime?: boolean;
    eveningJap?: boolean;
}

interface TtsVoiceItem {
    id?: string;
    language?: string;
}

const isAutomaticMode = (
    currentMode: CounterMode,
): boolean => currentMode === 'automatic';

const isValidCounterMode = (
    value: unknown,
): value is CounterMode =>
    value === 'manual' ||
    value === 'mala' ||
    value === 'automatic';

const parseGoalNumber = (
    raw: string | null,
): number | null => {
    if (!raw) {
        return null;
    }

    const parsed = Number(raw);

    return Number.isFinite(parsed) && parsed > 0
        ? Math.floor(parsed)
        : null;
};

const getTodayDateKey = (
    date = new Date(),
): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const getCurrentTimeSlot = (
    date = new Date(),
): TimeSlotKey => {
    const hour = date.getHours();

    if (hour >= 4 && hour < 12) {
        return 'morning';
    }

    if (hour >= 12 && hour < 16) {
        return 'afternoon';
    }

    if (hour >= 16 && hour < 21) {
        return 'evening';
    }

    return 'night';
};

const normalizeHistoryEntry = (
    rawEntry: unknown,
): DailyHistoryEntry => {
    if (typeof rawEntry === 'number') {
        const safeCount = Math.max(
            0,
            Math.floor(Number(rawEntry) || 0),
        );

        return {
            count: safeCount,
            slots: {
                morning: safeCount,
                afternoon: 0,
                evening: 0,
                night: 0,
            },
        };
    }

    if (
        rawEntry &&
        typeof rawEntry === 'object'
    ) {
        const obj = rawEntry as Partial<DailyHistoryEntry>;

        return {
            count: Math.max(
                0,
                Math.floor(Number(obj.count) || 0),
            ),
            slots: {
                morning: Math.max(
                    0,
                    Math.floor(Number(obj.slots?.morning) || 0),
                ),
                afternoon: Math.max(
                    0,
                    Math.floor(Number(obj.slots?.afternoon) || 0),
                ),
                evening: Math.max(
                    0,
                    Math.floor(Number(obj.slots?.evening) || 0),
                ),
                night: Math.max(
                    0,
                    Math.floor(Number(obj.slots?.night) || 0),
                ),
            },
        };
    }

    return {
        count: 0,
        slots: {
            morning: 0,
            afternoon: 0,
            evening: 0,
            night: 0,
        },
    };
};

const stopTtsSafely = (
    tts: TtsModule | null,
): void => {
    try {
        tts?.stop?.(true);
    } catch {
        // Ignore TTS stop errors.
    }
};

export const useJapCounterLogic = (
    palette: AppColors,
    language: string,
) => {
    const { t } = useTranslation();
    const navigation = useNavigation();

    const fallbackInitialTarget =
        DEFAULT_STATE.targetCount > 0
            ? DEFAULT_STATE.targetCount
            : BEADS_PER_MALA;

    const [mode, setMode] = useState<CounterMode>(
        DEFAULT_STATE.mode === 'automatic'
            ? 'automatic'
            : 'manual',
    );

    const [count, setCount] = useState<number>(
        DEFAULT_STATE.count,
    );

    const [targetCount, setTargetCount] = useState<number>(
        fallbackInitialTarget,
    );

    const [completedRounds, setCompletedRounds] = useState<number>(
        DEFAULT_STATE.completedRounds,
    );

    const [totalMalas, setTotalMalas] = useState<number>(
        DEFAULT_STATE.totalMalas,
    );

    const [soundEnabled, setSoundEnabled] = useState<boolean>(
        DEFAULT_STATE.soundEnabled,
    );

    const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(
        DEFAULT_STATE.vibrationEnabled,
    );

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

    const ttsRef = useRef<TtsModule | null>(null);

    const isMountedRef = useRef(true);

    // Tracks whether the Jap Counter screen is currently focused.
    const isScreenFocusedRef = useRef(false);

    const historyQueueRef = useRef<Promise<void>>(
        Promise.resolve(),
    );

    const prefsQueueRef = useRef<Promise<void>>(
        Promise.resolve(),
    );

    const floatAnim = useRef(
        new Animated.Value(0),
    ).current;

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
            isScreenFocusedRef.current = false;
        };
    }, []);

    const effectiveTarget =
        targetCount > 0
            ? targetCount
            : BEADS_PER_MALA;

    const latestCountsRef = useRef({
        count,
        effectiveTarget,
        completedRounds,
        totalMalas,
        soundEnabled,
        vibrationEnabled,
    });

    latestCountsRef.current = {
        count,
        effectiveTarget,
        completedRounds,
        totalMalas,
        soundEnabled,
        vibrationEnabled,
    };

    const spokenNaam = useMemo(
        () =>
            t('japCounter.spokenNaam', {
                defaultValue: 'राधा',
            }),
        [t],
    );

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
        stopTtsSafely(ttsRef.current);
    }, []);

    // Daily Jap history storage.
    const recordJapToDailyHistory = useCallback(
        (delta: number): void => {
            if (delta === 0) {
                return;
            }

            historyQueueRef.current =
                historyQueueRef.current
                    .then(async () => {
                        const key = getTodayDateKey();
                        const slot = getCurrentTimeSlot();

                        const raw = await AsyncStorage.getItem(
                            DAILY_HISTORY_STORAGE_KEY,
                        );

                        const parsed: DailyHistoryMap = raw
                            ? JSON.parse(raw)
                            : {};

                        const current = normalizeHistoryEntry(
                            parsed[key],
                        );

                        const nextCount = Math.max(
                            0,
                            current.count + delta,
                        );

                        const nextSlotCount = Math.max(
                            0,
                            current.slots[slot] + delta,
                        );

                        parsed[key] = {
                            count: nextCount,
                            slots: {
                                ...current.slots,
                                [slot]: nextSlotCount,
                            },
                        };

                        await AsyncStorage.setItem(
                            DAILY_HISTORY_STORAGE_KEY,
                            JSON.stringify(parsed),
                        );
                    })
                    .catch(() => {
                        // Ignore daily history storage errors.
                    });
        },
        [],
    );

    // Persist sound and vibration preferences.
    const persistSoundVibrationToSettings = useCallback(
        (
            patch: Partial<SoundVibrationPrefs>,
        ): void => {
            prefsQueueRef.current =
                prefsQueueRef.current
                    .then(async () => {
                        const raw = await AsyncStorage.getItem(
                            SOUND_VIBRATION_SETTINGS_KEY,
                        );

                        const current: SoundVibrationPrefs = raw
                            ? JSON.parse(raw)
                            : {};

                        await AsyncStorage.setItem(
                            SOUND_VIBRATION_SETTINGS_KEY,
                            JSON.stringify({
                                ...current,
                                ...patch,
                            }),
                        );
                    })
                    .catch(() => {
                        // Ignore settings storage write errors.
                    });
        },
        [],
    );

    // Sync daily goal from settings.
    const syncDailyGoalFromSettings = useCallback(
        async (isActive: () => boolean) => {
            try {
                const rawGoal = await AsyncStorage.getItem(
                    GOAL_STORAGE_KEY,
                );

                const parsedGoal = parseGoalNumber(rawGoal);

                if (!parsedGoal || !isActive()) {
                    return;
                }

                setTargetCount(prev =>
                    prev === parsedGoal
                        ? prev
                        : parsedGoal,
                );

                setCount(prev => {
                    const next =
                        prev >= parsedGoal
                            ? 0
                            : prev;

                    const nextRounds = Math.floor(
                        next / BEADS_PER_MALA,
                    );

                    latestCountsRef.current.count = next;
                    latestCountsRef.current.effectiveTarget =
                        parsedGoal;

                    latestCountsRef.current.completedRounds =
                        nextRounds;

                    setCompletedRounds(nextRounds);

                    return next;
                });
            } catch {
                // Ignore daily goal read errors.
            }
        },
        [],
    );

    // Sync sound and vibration preferences.
    const syncSoundVibrationFromSettings = useCallback(
        async (isActive: () => boolean) => {
            try {
                const raw = await AsyncStorage.getItem(
                    SOUND_VIBRATION_SETTINGS_KEY,
                );

                if (!raw || !isActive()) {
                    return;
                }

                const parsed = JSON.parse(
                    raw,
                ) as SoundVibrationPrefs;

                if (typeof parsed.ttsEnabled === 'boolean') {
                    setSoundEnabled(parsed.ttsEnabled);

                    if (!parsed.ttsEnabled) {
                        stopTtsSafely(ttsRef.current);
                    }
                }

                if (
                    typeof parsed.beadVibration === 'boolean'
                ) {
                    setVibrationEnabled(
                        parsed.beadVibration,
                    );

                    if (!parsed.beadVibration) {
                        stopJapVibration();
                    }
                }
            } catch {
                // Ignore settings storage read errors.
            }
        },
        [],
    );

    // Screen focus / blur handling.
    useFocusEffect(
        useCallback(() => {
            let active = true;

            isScreenFocusedRef.current = true;

            const isActive = () =>
                active && isMountedRef.current;

            void syncSoundVibrationFromSettings(isActive);
            void syncDailyGoalFromSettings(isActive);

            return () => {
                active = false;

                // Mark screen as unfocused immediately.
                isScreenFocusedRef.current = false;

                // Pause automatic Jap.
                setIsAutoRunning(false);

                // Stop ongoing TTS and vibration.
                stopAllFeedback();
            };
        }, [
            syncSoundVibrationFromSettings,
            syncDailyGoalFromSettings,
            stopAllFeedback,
        ]),
    );

    // TTS language configuration.
    useEffect(() => {
        let active = true;

        const tts = resolveTts();
        ttsRef.current = tts;

        if (!tts) {
            return undefined;
        }

        const locale = getTtsLocale(language);
        const base = locale.split('-')[0].toLowerCase();

        try {
            tts.setDefaultLanguage?.(locale);
            tts.setDefaultRate?.(0.52);
            tts.setDefaultPitch?.(1.0);

            if (
                typeof tts.voices === 'function' &&
                typeof tts.setDefaultVoice === 'function'
            ) {
                tts
                    .voices()
                    .then((list: unknown) => {
                        if (
                            !active ||
                            !isMountedRef.current ||
                            !Array.isArray(list)
                        ) {
                            return;
                        }

                        const voices = list as TtsVoiceItem[];

                        const match =
                            voices.find(
                                voice =>
                                    (voice.language || '')
                                        .toLowerCase() ===
                                    locale.toLowerCase(),
                            ) ??
                            voices.find(voice =>
                                (voice.language || '')
                                    .toLowerCase()
                                    .startsWith(base),
                            );

                        if (match?.id) {
                            tts.setDefaultVoice?.(match.id);
                        }
                    })
                    .catch(() => {
                        // Ignore TTS voice query errors.
                    });
            }
        } catch {
            // Ignore TTS configuration errors.
        }

        return () => {
            active = false;
        };
    }, [language]);

    // Initial state hydration.
    useEffect(() => {
        let mounted = true;

        const isActive = () =>
            mounted && isMountedRef.current;

        Promise.all([
            AsyncStorage.getItem(STORAGE_KEY),
            AsyncStorage.getItem(GOAL_STORAGE_KEY),
        ])
            .then(([raw, rawGoal]) => {
                if (!isActive()) {
                    return;
                }

                const savedGoal = parseGoalNumber(rawGoal);

                let hydratedTarget = fallbackInitialTarget;

                if (raw) {
                    const p = JSON.parse(
                        raw,
                    ) as Partial<PersistedJapState>;

                    if (isValidCounterMode(p.mode)) {
                        setMode(
                            p.mode === 'automatic'
                                ? 'automatic'
                                : 'manual',
                        );
                    }

                    if (
                        typeof p.targetCount === 'number' &&
                        p.targetCount > 0
                    ) {
                        hydratedTarget = p.targetCount;
                    }

                    if (savedGoal) {
                        hydratedTarget = savedGoal;
                    }

                    setTargetCount(hydratedTarget);

                    const safeCount =
                        typeof p.count === 'number' &&
                            p.count >= 0
                            ? p.count >= hydratedTarget
                                ? 0
                                : p.count
                            : 0;

                    setCount(safeCount);

                    const derivedRounds = Math.floor(
                        safeCount / BEADS_PER_MALA,
                    );

                    setCompletedRounds(
                        typeof p.completedRounds === 'number' &&
                            p.completedRounds >= 0
                            ? Math.max(
                                p.completedRounds,
                                derivedRounds,
                            )
                            : derivedRounds,
                    );

                    if (
                        typeof p.totalMalas === 'number' &&
                        p.totalMalas >= 0
                    ) {
                        setTotalMalas(
                            Math.max(
                                p.totalMalas,
                                derivedRounds,
                            ),
                        );
                    }

                    if (
                        typeof p.soundEnabled === 'boolean'
                    ) {
                        setSoundEnabled(p.soundEnabled);
                    }

                    if (
                        typeof p.vibrationEnabled === 'boolean'
                    ) {
                        setVibrationEnabled(
                            p.vibrationEnabled,
                        );
                    }
                } else if (savedGoal) {
                    setTargetCount(savedGoal);
                }
            })
            .catch(() => {
                // Ignore initial hydration parse errors.
            })
            .finally(() => {
                if (!isActive()) {
                    return;
                }

                setIsHydrated(true);

                void syncSoundVibrationFromSettings(
                    isActive,
                );
            });

        return () => {
            mounted = false;
        };

        // Initial hydration should run only once.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Persist counter state.
    useEffect(() => {
        if (!isHydrated) {
            return undefined;
        }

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
            AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(payload),
            ).catch(() => {
                // Ignore persistence errors.
            });

            saveMalaProgress({
                count,
                targetCount: effectiveTarget,
                completedRounds,
                totalMalas,
            }).catch(() => {
                // Ignore mala progress sync errors.
            });
        }, PERSIST_DEBOUNCE_MS);

        return () => clearTimeout(timer);
    }, [
        isHydrated,
        mode,
        count,
        effectiveTarget,
        completedRounds,
        totalMalas,
        soundEnabled,
        vibrationEnabled,
    ]);

    // Stop feedback when switching away from automatic mode.
    useEffect(() => {
        if (
            !isAutomaticMode(mode) &&
            isAutoRunning
        ) {
            setIsAutoRunning(false);
            stopAllFeedback();
        }
    }, [
        mode,
        isAutoRunning,
        stopAllFeedback,
    ]);

    // Cleanup floating animation and feedback on unmount.
    useEffect(
        () => () => {
            floatAnim.stopAnimation();
            stopAllFeedback();
        },
        [floatAnim, stopAllFeedback],
    );

    // Floating Naam animation.
    const triggerFloating = useCallback(() => {
        const currentStep = stepRef.current++;

        const offsetX =
            FLOATING_X_OFFSETS[
            currentStep % FLOATING_X_OFFSETS.length
            ] ?? 0;

        const color =
            colorPool[
            colorIdxRef.current %
            Math.max(colorPool.length, 1)
            ] ?? VIBRANT_NAAM_COLORS[0];

        colorIdxRef.current += 1;

        setBurst({
            color,
            offsetX,
            startY: 54,
            endY: -126,
        });

        floatAnim.stopAnimation();
        floatAnim.setValue(0);

        Animated.timing(floatAnim, {
            toValue: 1,
            duration: FLOAT_DURATION_MS,
            useNativeDriver: true,
        }).start();
    }, [colorPool, floatAnim]);

    // Sound and vibration feedback.
    const emitStepFeedback = useCallback(
        (withSound = true) => {
            const snap = latestCountsRef.current;

            if (snap.vibrationEnabled) {
                startJapVibration();
            }

            if (
                withSound &&
                snap.soundEnabled &&
                spokenNaam.trim()
            ) {
                try {
                    stopTtsSafely(ttsRef.current);

                    ttsRef.current?.speak?.(
                        spokenNaam.trim(),
                    );
                } catch {
                    // Ignore TTS speak errors.
                }
            }
        },
        [spokenNaam],
    );

    // Increment Jap count.
    const handleIncrement = useCallback(() => {
        const {
            count: prevCount,
            effectiveTarget: currentTarget,
            completedRounds: prevRounds,
            totalMalas: prevMalas,
        } = latestCountsRef.current;

        const rawNext = prevCount + 1;

        const completedOneMala =
            rawNext % BEADS_PER_MALA === 0;

        const reachedDailyGoal =
            rawNext >= currentTarget;

        const nextCount = reachedDailyGoal
            ? 0
            : rawNext;

        const nextRounds = reachedDailyGoal
            ? 0
            : completedOneMala
                ? prevRounds + 1
                : prevRounds;

        const nextMalas = completedOneMala
            ? prevMalas + 1
            : prevMalas;

        latestCountsRef.current = {
            ...latestCountsRef.current,
            count: nextCount,
            completedRounds: nextRounds,
            totalMalas: nextMalas,
        };

        setCount(nextCount);

        if (
            completedOneMala ||
            reachedDailyGoal
        ) {
            setCompletedRounds(nextRounds);
        }

        if (completedOneMala) {
            setTotalMalas(nextMalas);
        }

        recordJapToDailyHistory(1);
        triggerFloating();
        emitStepFeedback(true);
    }, [
        recordJapToDailyHistory,
        triggerFloating,
        emitStepFeedback,
    ]);

    // Decrement Jap count.
    const handleDecrement = useCallback(() => {
        const prevCount = latestCountsRef.current.count;

        if (prevCount <= 0) {
            return;
        }

        const nextCount = Math.max(
            0,
            prevCount - 1,
        );

        const nextRounds = Math.floor(
            nextCount / BEADS_PER_MALA,
        );

        latestCountsRef.current.count = nextCount;
        latestCountsRef.current.completedRounds =
            nextRounds;

        setCount(nextCount);
        setCompletedRounds(nextRounds);

        recordJapToDailyHistory(-1);
    }, [recordJapToDailyHistory]);

    // Reset Jap counter.
    const handleReset = useCallback(() => {
        const prevCount = latestCountsRef.current.count;

        setIsAutoRunning(false);

        latestCountsRef.current = {
            ...latestCountsRef.current,
            count: 0,
            completedRounds: 0,
            totalMalas: 0,
        };

        setCount(0);
        setCompletedRounds(0);
        setTotalMalas(0);

        floatAnim.setValue(0);
        stopAllFeedback();

        if (prevCount > 0) {
            recordJapToDailyHistory(-prevCount);
        }
    }, [
        floatAnim,
        stopAllFeedback,
        recordJapToDailyHistory,
    ]);

    // Change counter mode.
    const handleSelectMode = useCallback(
        (nextMode: CounterMode) => {
            if (nextMode !== 'automatic') {
                setIsAutoRunning(false);
                stopAllFeedback();
            }

            setMode(
                nextMode === 'automatic'
                    ? 'automatic'
                    : 'manual',
            );
        },
        [stopAllFeedback],
    );

    // Pause automatic Jap.
    const pauseAutoJap = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();
    }, [stopAllFeedback]);

    // Resume only when the screen is focused.
    const resumeAutoJap = useCallback(() => {
        if (!isScreenFocusedRef.current) {
            return;
        }

        setMode('automatic');
        setIsAutoRunning(true);
    }, []);

    // Automatic Jap interval.
    useEffect(() => {
        if (
            !isAutomaticMode(mode) ||
            !isAutoRunning ||
            !isScreenFocusedRef.current
        ) {
            return undefined;
        }

        const timer = setInterval(() => {
            // Prevent counting if screen loses focus.
            if (!isScreenFocusedRef.current) {
                return;
            }

            handleIncrement();
        }, AUTO_JAP_INTERVAL_MS);

        return () => {
            clearInterval(timer);
        };
    }, [
        mode,
        isAutoRunning,
        handleIncrement,
    ]);

    // Toggle sound.
    const handleToggleSound = useCallback(() => {
        setSoundEnabled(prev => {
            const next = !prev;

            if (!next) {
                stopTtsSafely(ttsRef.current);
            }

            persistSoundVibrationToSettings({
                ttsEnabled: next,
            });

            return next;
        });
    }, [persistSoundVibrationToSettings]);

    // Toggle vibration.
    const handleToggleVibration = useCallback(() => {
        setVibrationEnabled(prev => {
            const next = !prev;

            if (!next) {
                stopJapVibration();
            }

            persistSoundVibrationToSettings({
                beadVibration: next,
            });

            return next;
        });
    }, [persistSoundVibrationToSettings]);

    // Back navigation.
    const handleBackPress = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();

        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (
                navigation as {
                    navigate: (route: string) => void;
                }
            ).navigate('HomeTab');
        }
    }, [
        navigation,
        stopAllFeedback,
    ]);

    // Open sound and vibration settings.
    const handleOpenSettings = useCallback(() => {
        setIsAutoRunning(false);
        stopAllFeedback();

        (
            navigation as {
                navigate: (route: string) => void;
            }
        ).navigate('SoundVibrationSettings');
    }, [
        navigation,
        stopAllFeedback,
    ]);

    // Floating animation interpolation.
    const animatedOpacity = useMemo(
        () =>
            floatAnim.interpolate({
                inputRange: [0, 0.2, 0.85, 1],
                outputRange: [0, 1, 0.9, 0],
            }),
        [floatAnim],
    );

    const animatedTranslateY = useMemo(
        () =>
            floatAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [
                    burst.startY,
                    burst.endY,
                ],
            }),
        [
            floatAnim,
            burst.startY,
            burst.endY,
        ],
    );

    const animatedScale = useMemo(
        () =>
            floatAnim.interpolate({
                inputRange: [0, 0.45, 1],
                outputRange: [0.85, 1.12, 1.04],
            }),
        [floatAnim],
    );

    return {
        mode,
        handleSelectMode,

        count,
        targetCount: effectiveTarget,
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
    };
};

export default useJapCounterLogic;
