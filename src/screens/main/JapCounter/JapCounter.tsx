import React, { memo, useCallback, useMemo } from 'react';
import { useColorScheme, View } from 'react-native';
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
    MalaRingProps,
    ModeTabItem,
} from '@/navigation/types';
import { useJapCounterLogic } from './useJapCounterLogic';
import useJapCounterStyles from './styles';

const isAutomaticMode = (mode: CounterMode): boolean => mode === 'automatic';

const JapCounter: React.FC = () => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;
    const language = i18n.resolvedLanguage || i18n.language || 'hi';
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

    const tabs = useMemo<ReadonlyArray<ModeTabItem>>(
        () => [
            {
                key: 'manual',
                label: t('japCounter.manual', { defaultValue: 'मैनुअल' }),
            },
            {
                key: 'automatic',
                label: t('japCounter.automatic', { defaultValue: 'ऑटोमैटिक' }),
            },
        ],
        [t],
    );

    const activeTabKey: JapModeTabKey = automaticActive ? 'automatic' : 'manual';

    const headerTitle = t('japCounter.title', { defaultValue: 'जप काउंटर' });

    const ringHintText = useMemo(() => {
        if (!automaticActive) {
            return t('japCounter.manualStepHint', { defaultValue: '+ / − से गिनें' });
        }
        return isAutoRunning
            ? t('japCounter.autoRunningHint', { defaultValue: 'ऑटो जप जारी है...' })
            : t('japCounter.autoPausedHint', { defaultValue: 'ऑटो जप रुका हुआ है' });
    }, [automaticActive, isAutoRunning, t]);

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
            radhaAccentText: t('japCounter.radhaAccent', {
                defaultValue: 'राधे राधे',
            }),
            hintText: ringHintText,
            floatingText: t('japCounter.floatingNaam', { defaultValue: 'राधा' }),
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
            t,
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
                            key={`stats-${count}-${completedRounds}-${totalMalas}`}
                            palette={palette}
                            language={language}
                            count={count}
                            completedRounds={completedRounds}
                            totalMalas={totalMalas}
                        />
                        <PrimaryButton
                            title={t('japCounter.reset', { defaultValue: 'रीसेट' })}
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
                            mantraLabel={t('japCounter.defaultMantra', {
                                defaultValue: 'राधा',
                            })}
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
                                    ? t('japCounter.pause', { defaultValue: 'रोकें' })
                                    : t('japCounter.resume', {
                                        defaultValue: 'फिर शुरू करें',
                                    })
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