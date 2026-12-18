import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { SadhanaSummaryCardProps } from '@/navigation/types';
import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    loadOrUpdateSadhanaStreak,
    MalaProgressData,
    subscribeMalaProgress,
} from '@/utils/malaStorage';
import useSadhanaSummaryCardStyles from './styles';

const CARD_ACTIVE_OPACITY = 0.85;

const SadhanaSummaryCard: React.FC<SadhanaSummaryCardProps> = ({
    title,
    todayJapCount = 0,
    completedMalas = 0,
    streakDays = 0,
    theme = 'light',
    onPress,
}) => {
    const { t, i18n } = useTranslation();

    const [activeLanguage, setActiveLanguage] = useState<string>(
        () => i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
            setActiveLanguage(prev => (prev === next ? prev : next));
        };

        handleLangChange();
        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n]);

    const baseLang = activeLanguage.split(/[-_]/)[0].toLowerCase();
    const isEn = baseLang === 'en';

    const styles = useSadhanaSummaryCardStyles(theme, activeLanguage);

    const [malaProgress, setMalaProgress] = useState<MalaProgressData>(() => ({
        ...DEFAULT_MALA_PROGRESS,
        count: todayJapCount,
        completedRounds: completedMalas,
        totalMalas: completedMalas,
    }));
    const [hasPersistedData, setHasPersistedData] = useState<boolean>(false);
    const [persistedStreak, setPersistedStreak] = useState<number>(streakDays);

    const isMountedRef = useRef<boolean>(true);
    const syncSeqRef = useRef<number>(0);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const syncSummary = useCallback(
        async (sourceData?: MalaProgressData) => {
            const seq = ++syncSeqRef.current;
            const stored = sourceData ?? (await loadMalaProgress());
            if (!isMountedRef.current || seq !== syncSeqRef.current) {
                return;
            }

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

            if (!isMountedRef.current || seq !== syncSeqRef.current) {
                return;
            }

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
        return (
            malaProgress.totalMalas * malaProgress.targetCount + malaProgress.count
        );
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
                String(
                    t('home.todaySadhanaSummary', {
                        lng: activeLanguage,
                        defaultValue: isEn
                            ? "Today's Sadhana Glimpse"
                            : 'आज की साधना झलक',
                    }),
                ),
            todayJap: String(
                t('home.todayJap', {
                    lng: activeLanguage,
                    defaultValue: isEn ? "Today's Jap" : 'आज का जप',
                }),
            ),
            completedMalas: String(
                t('home.completedMalas', {
                    lng: activeLanguage,
                    defaultValue: isEn ? 'Completed Malas' : 'पूर्ण माला',
                }),
            ),
            streakDays: String(
                t('home.streakDays', {
                    lng: activeLanguage,
                    defaultValue: isEn ? 'Streak Days' : 'लगातार दिन',
                }),
            ),
        }),
        [title, t, isEn, activeLanguage],
    );

    const content = (
        <View style={styles.card}>
            <Text style={styles.title} numberOfLines={1} allowFontScaling={false}>
                {labels.title}
            </Text>

            <View style={styles.row}>
                <View style={styles.item}>
                    <Text
                        style={styles.value}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {resolvedTodayJap}
                    </Text>
                    <Text
                        style={styles.label}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {labels.todayJap}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.item}>
                    <Text
                        style={styles.value}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {resolvedCompletedMalas}
                    </Text>
                    <Text
                        style={styles.label}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {labels.completedMalas}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.item}>
                    <Text
                        style={styles.value}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {resolvedStreakDays}
                    </Text>
                    <Text
                        style={styles.label}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {labels.streakDays}
                    </Text>
                </View>
            </View>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={CARD_ACTIVE_OPACITY}
                accessibilityRole="button"
            >
                {content}
            </TouchableOpacity>
        );
    }

    return content;
};

SadhanaSummaryCard.displayName = 'SadhanaSummaryCard';

export default memo(SadhanaSummaryCard);