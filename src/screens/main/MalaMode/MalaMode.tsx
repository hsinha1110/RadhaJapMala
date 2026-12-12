import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { Animated, Text, View, useColorScheme } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import useMalaModeStyles from '@/screens/main/MalaMode/styles';
import {
    DEFAULT_RUDRAKSHA_STATE,
    MALA_BEADS_COUNT,
    StoredRudrakshaState,
} from '@/constants/data';
import useMalaTts from './useMalaTts';
import useRudrakshaProgress from '@/hooks/useRudrakshaProgress';
import RudrakshaRing from '@/components/RudrakshaRing/RudrakshaRing';
import MalaStatsRow from '@/components/MalaStatsRow/MalaStatsRow';
import MalaControlsRow from '@/components/MalaControlsRow/MalaControlsRow';
import { startJapVibration, stopJapVibration } from '@/utils/japFeedback';

const MalaMode: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const [currentLang, setCurrentLang] = useState<string>(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );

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

    const animOpacity = useRef(new Animated.Value(0)).current;
    const animTranslateY = useRef(new Animated.Value(0)).current;
    const animScale = useRef(new Animated.Value(0.85)).current;
    const completionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    const { speakNaam, stopSpeaking } = useMalaTts(currentLang);

    const triggerRadhaAnimation = useCallback(() => {
        animOpacity.stopAnimation();
        animTranslateY.stopAnimation();
        animScale.stopAnimation();

        animOpacity.setValue(1);
        animTranslateY.setValue(0);
        animScale.setValue(0.88);
        setBurstKey(k => k + 1);

        Animated.parallel([
            Animated.timing(animTranslateY, {
                toValue: -46,
                duration: 650,
                useNativeDriver: true,
            }),
            Animated.timing(animScale, {
                toValue: 1.14,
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

    const handleHydrate = useCallback((saved: StoredRudrakshaState) => {
        setCount(saved.count);
        setCompletedMalas(saved.completedMalas);
        setTotalJap(saved.totalJap);
        setSoundEnabled(saved.soundEnabled);
        setVibrationEnabled(saved.vibrationEnabled);
    }, []);

    useRudrakshaProgress({
        count,
        completedMalas,
        totalJap,
        soundEnabled,
        vibrationEnabled,
        onHydrate: handleHydrate,
    });

    const spokenNaam = useMemo(
        () =>
            t('japCounter.spokenNaam', {
                lng: currentLang,
                defaultValue: isEn ? 'Radha' : 'राधा',
            }),
        [t, currentLang, isEn],
    );

    const floatingNaam = useMemo(
        () =>
            t('japCounter.floatingNaam', {
                lng: currentLang,
                defaultValue: isEn ? 'Radha' : 'राधा',
            }),
        [t, currentLang, isEn],
    );

    const screenStrings = useMemo(
        () => ({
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
            belowLabel: t('japCounter.radhaAccent', {
                lng: currentLang,
                defaultValue: isEn ? 'Radha' : 'राधा',
            }),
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
        }),
        [t, currentLang, isEn],
    );

    const handleRudrakshaTap = useCallback(() => {
        const isMalaCompleted = count + 1 >= MALA_BEADS_COUNT;
        const nextCount = isMalaCompleted ? 0 : count + 1;

        setCount(nextCount);
        setTotalJap(prev => prev + 1);
        triggerRadhaAnimation();

        if (isMalaCompleted) {
            setCompletedMalas(m => m + 1);
            if (vibrationEnabled) {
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
        vibrationEnabled,
        soundEnabled,
        spokenNaam,
        speakNaam,
        triggerRadhaAnimation,
    ]);

    const handleReset = useCallback(() => {
        setCount(0);
        setCompletedMalas(0);
        setTotalJap(0);
        stopSpeaking();
        stopJapVibration();
    }, [stopSpeaking]);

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
            return next;
        });
    }, [stopSpeaking]);

    const handleToggleVibration = useCallback(() => {
        setVibrationEnabled(prev => {
            const next = !prev;
            if (!next) {
                stopJapVibration();
            }
            return next;
        });
    }, []);

    const isResetDisabled = count === 0 && completedMalas === 0 && totalJap === 0;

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
                <View style={{ position: 'relative', alignItems: 'center' }}>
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
                        style={{
                            position: 'absolute',
                            top: 24,
                            alignSelf: 'center',
                            opacity: animOpacity,
                            transform: [
                                { translateY: animTranslateY },
                                { scale: animScale },
                            ],
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 22,
                                fontWeight: '700',
                                color: palette.primary,
                                textShadowColor: 'rgba(0, 0, 0, 0.14)',
                                textShadowOffset: { width: 0, height: 1 },
                                textShadowRadius: 3,
                            }}
                        >
                            {floatingNaam}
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
            </View>
        </View>
    );
};

export default memo(MalaMode);