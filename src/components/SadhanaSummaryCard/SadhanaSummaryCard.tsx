import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { ThemeType } from '@/styles/colors';
import { SadhanaSummaryCardProps } from '@/navigation/types';
import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    loadOrUpdateSadhanaStreak,
    MalaProgressData,
    subscribeMalaProgress,
} from '@/utils/malaStorage';
import useSadhanaSummaryCardStyles from './styles';

const SadhanaSummaryCard: React.FC<SadhanaSummaryCardProps> = ({
    title,
    todayJapCount = 0,
    completedMalas = 0,
    streakDays = 0,
    theme = 'light',
    onPress,
}) => {
    const { t, i18n } = useTranslation();
    const activeLanguage = i18n.resolvedLanguage || i18n.language || 'hi';
    const baseLang = activeLanguage.split('-')[0];
    const isEn = baseLang === 'en';

    const styles = useSadhanaSummaryCardStyles(theme, activeLanguage);

    const [malaProgress, setMalaProgress] = useState<MalaProgressData>({
        ...DEFAULT_MALA_PROGRESS,
        count: todayJapCount,
        completedRounds: completedMalas,
        totalMalas: completedMalas,
    });
    const [hasPersistedData, setHasPersistedData] = useState<boolean>(false);
    const [persistedStreak, setPersistedStreak] = useState<number>(streakDays);

    const syncSummary = useCallback(
        async (sourceData?: MalaProgressData) => {
            const stored = sourceData ?? (await loadMalaProgress());
            const activeStored = stored.updatedAt > 0;

            if (activeStored) {
                setHasPersistedData(true);
                setMalaProgress(stored);
            } else {
                setMalaProgress(prev => ({
                    ...prev,
                    count: todayJapCount,
                    completedRounds: completedMalas,
                    totalMalas: completedMalas,
                }));
            }

            const totalActiveJap = activeStored
                ? stored.totalMalas * stored.targetCount + stored.count
                : todayJapCount;

            const computedStreak = await loadOrUpdateSadhanaStreak(
                totalActiveJap > 0 || (streakDays ?? 0) > 0,
            );

            setPersistedStreak(
                computedStreak > 0 ? computedStreak : (streakDays ?? 0),
            );
        },
        [todayJapCount, completedMalas, streakDays],
    );

    useEffect(() => {
        syncSummary();
        const unsubscribe = subscribeMalaProgress(next => {
            syncSummary(next);
        });
        return unsubscribe;
    }, [syncSummary]);

    useFocusEffect(
        useCallback(() => {
            syncSummary();
        }, [syncSummary]),
    );

    const resolvedTodayJap = useMemo(() => {
        if (!hasPersistedData) {
            return todayJapCount ?? 0;
        }
        return malaProgress.totalMalas * malaProgress.targetCount + malaProgress.count;
    }, [hasPersistedData, todayJapCount, malaProgress]);

    const resolvedCompletedMalas = useMemo(() => {
        if (!hasPersistedData) {
            return completedMalas ?? 0;
        }
        return malaProgress.completedRounds;
    }, [hasPersistedData, completedMalas, malaProgress.completedRounds]);

    const resolvedStreakDays = persistedStreak ?? 0;

    const labels = useMemo(
        () => ({
            title:
                title ||
                t('home.todaySadhanaSummary', {
                    defaultValue: isEn ? "Today's Sadhana Glimpse" : 'आज की साधना झलक',
                }),
            todayJap: t('home.todayJap', {
                defaultValue: isEn ? "Today's Jap" : 'आज का जप',
            }),
            completedMalas: t('home.completedMalas', {
                defaultValue: isEn ? 'Completed Malas' : 'पूर्ण माला',
            }),
            streakDays: t('home.streakDays', {
                defaultValue: isEn ? 'Streak Days' : 'लगातार दिन',
            }),
        }),
        [title, t, isEn, activeLanguage],
    );

    const content = (
        <View style={styles.card}>
            <Text style={styles.title} numberOfLines={1}>
                {labels.title}
            </Text>

            <View style={styles.row}>
                <View style={styles.item}>
                    <Text style={styles.value} numberOfLines={1}>
                        {resolvedTodayJap}
                    </Text>
                    <Text style={styles.label} numberOfLines={1}>
                        {labels.todayJap}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.item}>
                    <Text style={styles.value} numberOfLines={1}>
                        {resolvedCompletedMalas}
                    </Text>
                    <Text style={styles.label} numberOfLines={1}>
                        {labels.completedMalas}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.item}>
                    <Text style={styles.value} numberOfLines={1}>
                        {resolvedStreakDays}
                    </Text>
                    <Text style={styles.label} numberOfLines={1}>
                        {labels.streakDays}
                    </Text>
                </View>
            </View>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
                {content}
            </TouchableOpacity>
        );
    }

    return content;
};

export default memo(SadhanaSummaryCard);