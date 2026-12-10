import React, { memo, useCallback, useMemo, useState } from 'react';
import {
    View,
    useColorScheme,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import ModeTabBar from '@/components/ModeTabBar/ModeTabBar';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import useJapCounterStyles from './styles';
import { ModeTabItem } from '@/navigation/types';

type CounterMode = 'manual' | 'mala';

const MALA_TARGET = 108;

const JapCounter: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const colorScheme = useColorScheme();

    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;
    const language = i18n.resolvedLanguage || i18n.language || 'hi';

    const [mode, setMode] = useState<CounterMode>('manual');
    const [count, setCount] = useState<number>(108);
    const [targetCount] = useState<number>(MALA_TARGET);
    const [completedRounds, setCompletedRounds] = useState<number>(5);
    const [totalMalas, setTotalMalas] = useState<number>(5);

    const styles = useJapCounterStyles(palette, language);

    const tabs = useMemo<ReadonlyArray<ModeTabItem>>(
        () => [
            {
                key: 'manual',
                label: t('japCounter.manual', { defaultValue: 'मैनुअल' }),
            },
            {
                key: 'mala',
                label: t('japCounter.malaMode', { defaultValue: 'माला मोड' }),
            },
        ],
        [t],
    );

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
            return;
        }
        (navigation as { navigate: (name: string) => void }).navigate('HomeTab');
    }, [navigation]);

    const handleIncrement = useCallback(() => {
        setCount(prev => {
            const next = prev + 1;
            if (next >= targetCount) {
                setCompletedRounds(r => r + 1);
                setTotalMalas(m => m + 1);
                return mode === 'mala' ? 0 : next;
            }
            return next;
        });
    }, [mode, targetCount]);

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={t('japCounter.title', { defaultValue: 'जप काउंटर' })}
                onBackPress={handleBackPress}
                gradientKey="japCounter"
                theme={theme}
                language={language}
            />

            <ModeTabBar
                tabs={tabs}
                activeTab={mode}
                theme={theme}
                language={language}
                onChangeTab={setMode}
            />
        </View>
    );
};

export default memo(JapCounter);