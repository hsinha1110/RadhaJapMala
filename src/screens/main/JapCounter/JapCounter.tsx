import React, { memo, useMemo } from 'react';
import { ScrollView, useColorScheme, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import ModeTabBar from '@/components/ModeTabBar/ModeTabBar';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import MalaRing from '@/components/MalaRing/MalaRing';
import MalaModeSection from '@/components/MalaModeSection/MalaModeSection';
import JapStatsRow from '@/components/JapStatsRow/JapStatsRow';
import CircularStepButton from '@/components/CircularStepButton/CircularStepButton';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { ModeTabItem } from '@/navigation/types';
import { useJapCounterLogic } from './useJapCounterLogic';
import useJapCounterStyles from './styles';

const JapCounter: React.FC = () => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;
    const language = i18n.resolvedLanguage || i18n.language || 'hi';
    const styles = useJapCounterStyles(palette, language);
    const logic = useJapCounterLogic(palette, language);

    const tabs = useMemo<ReadonlyArray<ModeTabItem>>(
        () => [
            { key: 'manual', label: t('japCounter.manual', { defaultValue: 'मैनुअल' }) },
            { key: 'mala', label: t('japCounter.malaMode', { defaultValue: 'माला मोड' }) },
        ],
        [t],
    );

    const headerTitle =
        logic.mode === 'mala'
            ? t('japCounter.malaModeTitle', { defaultValue: 'माला मोड' })
            : t('japCounter.title', { defaultValue: 'जप काउंटर' });

    const ringProps = useMemo(
        () => ({
            palette,
            language,
            count: logic.count,
            targetCount: logic.targetCount,
            totalBeads: logic.TOTAL_BEADS,
            isMalaTapEnabled: logic.mode === 'mala',
            radhaAccentText: t('japCounter.radhaAccent', { defaultValue: 'राधा' }),
            hintText:
                logic.mode === 'mala'
                    ? t('japCounter.tapToCount', { defaultValue: 'जप गिनें' })
                    : t('japCounter.manualStepHint', { defaultValue: '+ / − से गिनें' }),
            floatingText: t('japCounter.floatingNaam', { defaultValue: 'राधा' }),
            burst: logic.burst,
            animatedOpacity: logic.animatedOpacity,
            animatedTranslateY: logic.animatedTranslateY,
            animatedScale: logic.animatedScale,
            onPressRing: logic.handleIncrement,
        }),
        [palette, language, logic, t],
    );

    const isResetDisabled = logic.count === 0 && logic.completedRounds === 0 && logic.totalMalas === 0;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={headerTitle}
                onBackPress={logic.handleBackPress}
                gradientKey="japCounter"
                theme={theme}
                language={language}
            />
            <ModeTabBar
                tabs={tabs}
                activeTab={logic.mode}
                theme={theme}
                language={language}
                onChangeTab={key => {
                    if (key === 'manual' || key === 'mala') logic.setMode(key);
                }}
            />
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {logic.mode === 'manual' ? (
                    <View style={styles.modeSection}>
                        <View style={styles.manualRow}>
                            <CircularStepButton palette={palette} language={language} symbol="−" onPress={logic.handleDecrement} />
                            <MalaRing {...ringProps} />
                            <CircularStepButton palette={palette} language={language} symbol="+" onPress={logic.handleIncrement} />
                        </View>
                        <JapStatsRow
                            palette={palette}
                            language={language}
                            count={logic.count}
                            completedRounds={logic.completedRounds}
                            totalMalas={logic.totalMalas}
                        />
                        <PrimaryButton
                            title={t('japCounter.reset', { defaultValue: 'रीसेट' })}
                            onPress={logic.handleReset}
                            disabled={isResetDisabled}
                            buttonStyle={styles.resetButton}
                            textStyle={styles.resetButtonText}
                        />
                    </View>
                ) : (
                    <MalaModeSection
                        palette={palette}
                        language={language}
                        mantraLabel={t('japCounter.defaultMantra', { defaultValue: 'राधा' })}
                        soundEnabled={logic.soundEnabled}
                        vibrationEnabled={logic.vibrationEnabled}
                        ringProps={ringProps}
                        onOpenSettings={logic.handleOpenSettings}
                        onToggleSound={() => logic.setSoundEnabled(p => !p)}
                        onToggleVibration={logic.handleToggleVibration}
                    />
                )}
            </ScrollView>
        </View>
    );
};

export default memo(JapCounter);