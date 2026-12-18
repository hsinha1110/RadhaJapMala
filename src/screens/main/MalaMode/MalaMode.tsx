import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Animated, Text, Vibration, View, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import RudrakshaRing from '@/components/RudrakshaRing/RudrakshaRing';
import MalaStatsRow from '@/components/MalaStatsRow/MalaStatsRow';
import MalaControlsRow from '@/components/MalaControlsRow/MalaControlsRow';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import useMalaModeStyles from '@/screens/main/MalaMode/styles';
import { DEFAULT_RUDRAKSHA_STATE, MALA_BEADS_COUNT } from '@/constants/data';
import { BottomTabParamList, SoundVibrationPrefs } from '@/navigation/types';
import { startJapVibration, stopJapVibration } from '@/utils/japFeedback';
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
    loadSavedDailyGoal,
    SOUND_VIBRATION_SETTINGS_KEY,
    syncMalaStreakWithActivity,
} from '@/utils/malaStreakSync';
import { useFloatingBurst } from '@/hooks/useFloatingBurst';
import useRudrakshaProgress from '@/hooks/useRudrakshaProgress';
import useMalaTts from '../../../hooks/useMalaTts';

const DEFAULT_MANTRA_KEY = 'default::radhe-radhe';
const MALA_VIBRATION_PATTERN = [0, 300, 100, 300];
const SAVE_DEBOUNCE_MS = 350;

type MalaModeProps = {
    lang?: string;
};

const MalaMode: React.FC<MalaModeProps> = ({ lang }) => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const theme: ThemeType = useColorScheme() === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const [currentLang, setCurrentLang] = useState<string>(
        () => lang || i18n.resolvedLanguage || i18n.language || 'hi',
    );
    const activeLang = lang || currentLang;
    const langRef = useRef(activeLang);
    langRef.current = activeLang;

    const [activeMantra, setActiveMantra] = useState<MantraItem | null>(null);
    const [isMantraReady, setIsMantraReady] = useState(false);
    const [dailyGoal, setDailyGoal] = useState(MALA_BEADS_COUNT);
    const [count, setCount] = useState(DEFAULT_RUDRAKSHA_STATE.count);
    const [completedMalas, setCompletedMalas] = useState(
        DEFAULT_RUDRAKSHA_STATE.completedMalas,
    );
    const [totalJap, setTotalJap] = useState(DEFAULT_RUDRAKSHA_STATE.totalJap);
    const [soundEnabled, setSoundEnabled] = useState(
        DEFAULT_RUDRAKSHA_STATE.soundEnabled,
    );
    const [vibrationEnabled, setVibrationEnabled] = useState(
        DEFAULT_RUDRAKSHA_STATE.vibrationEnabled,
    );

    const malaCompleteVibrationRef = useRef(true);
    const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const prefsQueueRef = useRef<Promise<void>>(Promise.resolve());
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const styles = useMalaModeStyles(palette, activeLang);
    const { speakNaam, stopSpeaking, refreshTtsPref } = useMalaTts(activeLang);
    const { burstKey, animOpacity, animTranslateY, animScale, triggerBurst } =
        useFloatingBurst();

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

    const activeMantraKey = activeMantra?.id || DEFAULT_MANTRA_KEY;
    const currentMantraKeyRef = useRef(activeMantraKey);
    currentMantraKeyRef.current = activeMantraKey;

    const latestProgressRef = useRef({ count, completedMalas, totalJap });
    latestProgressRef.current = { count, completedMalas, totalJap };

    const resolvedMantraName = useMemo(() => {
        const fallback = t('japCounter.defaultMantra', {
            lng: activeLang,
            defaultValue: 'राधा',
        });
        if (!activeMantra) return fallback;
        if (activeMantra.isCustom) return activeMantra.name?.trim() || fallback;
        const matched = DEFAULT_MANTRAS.find(d => d.id === activeMantra.id);
        return (
            getLocalizedMantraName(
                matched ? { ...matched, ...activeMantra } : activeMantra,
                activeLang,
            ) || fallback
        );
    }, [activeMantra, activeLang, t]);

    const persistSoundPatch = useCallback((patch: SoundVibrationPrefs) => {
        prefsQueueRef.current = prefsQueueRef.current
            .then(async () => {
                const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
                const current: SoundVibrationPrefs = raw ? JSON.parse(raw) : {};
                await AsyncStorage.setItem(
                    SOUND_VIBRATION_SETTINGS_KEY,
                    JSON.stringify({ ...current, ...patch }),
                );
            })
            .catch(() => {
                // Ignore write error
            });
    }, []);

    const syncSoundPrefs = useCallback(
        async (isActive: () => boolean) => {
            try {
                const raw = await AsyncStorage.getItem(SOUND_VIBRATION_SETTINGS_KEY);
                if (!raw || !isActive()) return;
                const parsed = JSON.parse(raw) as SoundVibrationPrefs;
                if (typeof parsed.ttsEnabled === 'boolean') {
                    setSoundEnabled(parsed.ttsEnabled);
                    if (!parsed.ttsEnabled) stopSpeaking();
                }
                if (typeof parsed.beadVibration === 'boolean') {
                    setVibrationEnabled(parsed.beadVibration);
                    if (!parsed.beadVibration) stopJapVibration();
                }
                if (typeof parsed.malaCompleteVibration === 'boolean') {
                    malaCompleteVibrationRef.current = parsed.malaCompleteVibration;
                }
            } catch {
                // Ignore read error
            }
        },
        [stopSpeaking],
    );

    const syncMantraAndProgress = useCallback(async (isActive: () => boolean) => {
        if (currentMantraKeyRef.current) {
            await saveMantraProgress(
                currentMantraKeyRef.current,
                latestProgressRef.current,
            );
        }
        const savedMantra = await getActiveMantra();
        if (!isActive()) return;
        setActiveMantra(savedMantra);
        const nextKey = savedMantra?.id || DEFAULT_MANTRA_KEY;
        currentMantraKeyRef.current = nextKey;
        const saved = await getMantraProgress(nextKey);
        if (!isActive()) return;
        setCount(saved.count);
        setCompletedMalas(saved.completedMalas);
        setTotalJap(saved.totalJap);
        setIsMantraReady(true);
    }, []);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            const isActive = () => active && isMountedRef.current;

            void Promise.all([
                syncMantraAndProgress(isActive),
                syncSoundPrefs(isActive),
                loadSavedDailyGoal().then(g => {
                    if (isActive()) {
                        setDailyGoal(prev => (prev === g ? prev : g));
                    }
                }),
                refreshTtsPref(),
            ]);

            return () => {
                active = false;
                stopSpeaking();
                stopJapVibration();
                if (saveTimerRef.current) {
                    clearTimeout(saveTimerRef.current);
                    saveTimerRef.current = null;
                }
                void saveMantraProgress(
                    currentMantraKeyRef.current,
                    latestProgressRef.current,
                );
            };
        }, [syncMantraAndProgress, syncSoundPrefs, refreshTtsPref, stopSpeaking]),
    );

    useEffect(() => {
        if (!isMantraReady) return undefined;
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
            saveTimerRef.current = null;
            void saveMantraProgress(activeMantraKey, {
                count,
                completedMalas,
                totalJap,
            });
        }, SAVE_DEBOUNCE_MS);
        return () => {
            if (saveTimerRef.current) {
                clearTimeout(saveTimerRef.current);
                saveTimerRef.current = null;
            }
        };
    }, [isMantraReady, activeMantraKey, count, completedMalas, totalJap]);

    useEffect(() => {
        return () => {
            stopJapVibration();
            Vibration.cancel();
        };
    }, []);

    useRudrakshaProgress({
        mantraId: activeMantraKey,
        initialBeads: MALA_BEADS_COUNT,
        count,
    });

    const screenStrings = useMemo(
        () => ({
            headerTitle: t('japCounter.malaMode', { lng: activeLang }),
            tapHint: t('malaMode.tapHint', { lng: activeLang }),
            completedMalas: t('malaMode.completedMalas', { lng: activeLang }),
            totalJap: t('malaMode.totalJap', { lng: activeLang }),
            soundLabel: t('malaMode.soundLabel', { lng: activeLang }),
            vibrationLabel: t('malaMode.vibrationLabel', { lng: activeLang }),
            resetLabel: t('japCounter.reset', { lng: activeLang }),
            addMantraLabel: t('malaMode.addMantra', { lng: activeLang }),
        }),
        [t, activeLang],
    );

    const cleanupAudioVib = useCallback(() => {
        stopSpeaking();
        stopJapVibration();
        Vibration.cancel();
    }, [stopSpeaking]);

    const handleRudrakshaTap = useCallback(() => {
        const prev = latestProgressRef.current;
        const done = prev.count + 1 >= MALA_BEADS_COUNT;
        const nextCount = done ? 0 : prev.count + 1;
        const nextMalas = done ? prev.completedMalas + 1 : prev.completedMalas;
        const nextTotal = prev.totalJap + 1;

        latestProgressRef.current = {
            count: nextCount,
            completedMalas: nextMalas,
            totalJap: nextTotal,
        };

        setCount(nextCount);
        setTotalJap(nextTotal);
        if (done) setCompletedMalas(nextMalas);
        triggerBurst();

        void syncMalaStreakWithActivity(
            nextCount,
            nextMalas,
            nextTotal,
            true,
            dailyGoal,
        );

        if (done && vibrationEnabled && malaCompleteVibrationRef.current) {
            Vibration.vibrate(MALA_VIBRATION_PATTERN);
        } else if (vibrationEnabled) {
            startJapVibration();
        }
        if (soundEnabled) speakNaam(resolvedMantraName);
    }, [
        dailyGoal,
        vibrationEnabled,
        soundEnabled,
        resolvedMantraName,
        speakNaam,
        triggerBurst,
    ]);

    const handleReset = useCallback(() => {
        latestProgressRef.current = { ...DEFAULT_MANTRA_PROGRESS };
        setCount(DEFAULT_MANTRA_PROGRESS.count);
        setCompletedMalas(DEFAULT_MANTRA_PROGRESS.completedMalas);
        setTotalJap(DEFAULT_MANTRA_PROGRESS.totalJap);
        void saveMantraProgress(activeMantraKey, DEFAULT_MANTRA_PROGRESS);
        void syncMalaStreakWithActivity(0, 0, 0, false, dailyGoal);
        cleanupAudioVib();
    }, [activeMantraKey, dailyGoal, cleanupAudioVib]);

    const handleBackPress = useCallback(() => {
        cleanupAudioVib();
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (n: string) => void }).navigate('HomeTab');
        }
    }, [navigation, cleanupAudioVib]);

    const handleToggleSound = useCallback(() => {
        setSoundEnabled(prev => {
            const next = !prev;
            if (!next) stopSpeaking();
            persistSoundPatch({ ttsEnabled: next });
            return next;
        });
    }, [stopSpeaking, persistSoundPatch]);

    const handleToggleVibration = useCallback(() => {
        setVibrationEnabled(prev => {
            const next = !prev;
            if (!next) {
                stopJapVibration();
                Vibration.cancel();
            }
            persistSoundPatch({ beadVibration: next });
            return next;
        });
    }, [persistSoundPatch]);

    const handleAddMantra = useCallback(() => {
        cleanupAudioVib();
        void saveMantraProgress(activeMantraKey, latestProgressRef.current);
        (
            navigation as { navigate: (name: keyof BottomTabParamList) => void }
        ).navigate('MantrasTab');
    }, [navigation, cleanupAudioVib, activeMantraKey]);

    const floatingColor = activeMantra?.themeColor || palette.primary;
    const isResetDisabled = count === 0 && completedMalas === 0 && totalJap === 0;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={screenStrings.headerTitle}
                onBackPress={handleBackPress}
                gradientKey="japCounter"
                theme={theme}
                language={activeLang}
            />
            <View style={styles.scrollContent}>
                <View style={styles.ringWrapper}>
                    <RudrakshaRing
                        count={count}
                        tapHint={screenStrings.tapHint}
                        belowLabel={resolvedMantraName}
                        palette={palette}
                        styles={styles}
                        onTap={handleRudrakshaTap}
                    />
                    <Animated.View
                        key={burstKey}
                        pointerEvents="none"
                        style={[
                            styles.floatingBurstContainer,
                            {
                                opacity: animOpacity,
                                transform: [
                                    { translateY: animTranslateY },
                                    { scale: animScale },
                                ],
                            },
                        ]}
                    >
                        <Text
                            style={[styles.floatingBurstText, { color: floatingColor }]}
                            allowFontScaling={false}
                        >
                            {resolvedMantraName}
                        </Text>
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