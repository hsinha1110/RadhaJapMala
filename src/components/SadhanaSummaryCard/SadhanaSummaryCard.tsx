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
import useSadhanaSummaryCardStyles from '@/components/SadhanaSummaryCard/styles';

const CARD_ACTIVE_OPACITY = 0.85;

type SadhanaSummaryCardExtendedProps = SadhanaSummaryCardProps & {
    lang?: string;
};

const SadhanaSummaryCard: React.FC<SadhanaSummaryCardExtendedProps> = ({
    title,
    todayJapCount = 0,
    completedMalas = 0,
    streakDays = 0,
    theme = 'light',
    lang,
    onPress,
}) => {
    const { t, i18n } = useTranslation();

    const [currentLang, setCurrentLang] = useState<string>(
        () => lang || i18n.resolvedLanguage || i18n.language || 'hi',
    );

    const activeLanguage = lang || currentLang;
    const langRef = useRef(activeLanguage);
    langRef.current = activeLanguage;

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            const next =
                lang || lng || i18n.resolvedLanguage || i18n.language || 'hi';
            if (langRef.current !== next) {
                langRef.current = next;
                setCurrentLang(next);
            }
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n, lang]);

    const baseLang = activeLanguage.split(/[-_]/)[0].toLowerCase();
    const isEn = baseLang === 'en';

    const styles = useSadhanaSummaryCardStyles(theme, activeLanguage);

    const latestPropsRef = useRef({
        todayJapCount,
        completedMalas,
        streakDays,
    });
    latestPropsRef.current = { todayJapCount, completedMalas, streakDays };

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
    const inFlightSyncRef = useRef<Promise<void> | null>(null);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const applyProgressAndStreak = useCallback(
        async (sourceData?: MalaProgressData, forceStorageRead = false) => {
            const seq = ++syncSeqRef.current;
            const stored =
                sourceData ??
                (forceStorageRead ? await loadMalaProgress() : DEFAULT_MALA_PROGRESS);

            if (!isMountedRef.current || seq !== syncSeqRef.current) {
                return;
            }

            const {
                todayJapCount: propJap,
                completedMalas: propMalas,
                streakDays: propStreak,
            } = latestPropsRef.current;

            const activeStored = stored.updatedAt > 0;

            if (activeStored) {
                setHasPersistedData(true);
                setMalaProgress(stored);
            } else if (forceStorageRead) {
                setMalaProgress(prev => ({
                    ...prev,
                    count: propJap,
                    completedRounds: propMalas,
                    totalMalas: propMalas,
                }));
            }

            const totalActiveJap = activeStored
                ? stored.totalMalas * stored.targetCount + stored.count
                : propJap;

            const computedStreak = await loadOrUpdateSadhanaStreak(
                totalActiveJap > 0 || (propStreak ?? 0) > 0,
            );

            if (!isMountedRef.current || seq !== syncSeqRef.current) {
                return;
            }

            setPersistedStreak(computedStreak > 0 ? computedStreak : (propStreak ?? 0));
        },
        [],
    );

    const syncSummary = useCallback(() => {
        if (inFlightSyncRef.current) {
            return inFlightSyncRef.current;
        }

        const task = applyProgressAndStreak(undefined, true).finally(() => {
            if (inFlightSyncRef.current === task) {
                inFlightSyncRef.current = null;
            }
        });

        inFlightSyncRef.current = task;
        return task;
    }, [applyProgressAndStreak]);

    useEffect(() => {
        void syncSummary();
        const unsubscribe = subscribeMalaProgress(next => {
            if (!isMountedRef.current) {
                return;
            }
            void applyProgressAndStreak(next, false);
        });
        return unsubscribe;
    }, [syncSummary, applyProgressAndStreak]);

    useFocusEffect(
        useCallback(() => {
            void syncSummary();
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