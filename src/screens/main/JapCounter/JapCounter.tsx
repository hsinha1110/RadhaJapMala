import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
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
    BottomTabParamList,
    CounterMode,
    JapModeTabKey,
    MalaRingProps,
    ModeTabItem,
} from '@/navigation/types';
import { useJapCounterLogic } from './useJapCounterLogic';
import useJapCounterStyles from './styles';

type LocalizedMap = {
    hi: string;
    en: string;
    mr: string;
    gu: string;
    bn: string;
    ta: string;
};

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

const JapCounter: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const [language, setLanguage] = useState<string>(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );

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
        handleToggleVibration,
    } = logic;

    const automaticActive = isAutomaticMode(mode);

    const onStepIncrement = useCallback(() => {
        handleIncrement();
    }, [handleIncrement]);

    const onStepDecrement = useCallback(() => {
        handleDecrement();
    }, [handleDecrement]);

    const handleAutoActionPress = useCallback(() => {
        if (isAutoRunning) {
            pauseAutoJap();
        } else {
            resumeAutoJap();
        }
    }, [isAutoRunning, pauseAutoJap, resumeAutoJap]);

    const handleNavigateToMantra = useCallback(() => {
        if (isAutoRunning) {
            pauseAutoJap();
        }
        const nav = navigation as {
            navigate: (routeName: keyof BottomTabParamList) => void;
            getParent?: () =>
                | { navigate: (routeName: keyof BottomTabParamList) => void }
                | undefined;
        };
        const parentNav = nav.getParent?.();
        if (parentNav) {
            parentNav.navigate('Mantra');
        } else {
            nav.navigate('Mantra');
        }
    }, [navigation, isAutoRunning, pauseAutoJap]);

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

    const ringProps: MalaRingProps = useMemo(
        () => ({
            palette,
            language,
            count,
            targetCount,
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
            count,
            targetCount,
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
        count === 0 && completedRounds === 0 && totalMalas === 0;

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
                            key={`stats-${count}-${completedRounds}-${totalMalas}-${language}`}
                            palette={palette}
                            language={language}
                            count={count}
                            completedRounds={completedRounds}
                            totalMalas={totalMalas}
                        />
                        <PrimaryButton
                            title={resetLabel}
                            onPress={handleReset}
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