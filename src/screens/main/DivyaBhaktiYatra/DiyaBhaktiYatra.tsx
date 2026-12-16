import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    useColorScheme,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { FireIcon as FireSolidIcon, CheckCircleIcon } from 'react-native-heroicons/solid';
import { LockClosedIcon, PlusCircleIcon } from 'react-native-heroicons/outline';

import AppHeader from '@/components/AppHeader/AppHeader';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    MalaProgressData,
    saveMalaProgress,
    subscribeMalaProgress,
} from '@/utils/malaStorage';
import createBhaktiYatraStyles from './styles';
import { MAX_BOOST_GAP_DAYS, MAX_RESTORES_PER_WEEK, MILESTONES, WEEK_DAY_KEYS } from '@/constants/data';
import { MilestoneConfig } from '@/navigation/types';


const getCurrentWeekKey = (date = new Date()): string => {
    const utcDate = new Date(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );
    const dayNum = utcDate.getUTCDay() || 7;
    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(
        ((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
    );
    return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

const getTodayKey = (date = new Date()): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const DivyaBhaktiYatra: React.FC = () => {
    const navigation = useNavigation();
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = Colors[theme] ?? Colors.light;

    const activeLang = i18n.resolvedLanguage || i18n.language || 'hi';
    const styles = useMemo(
        () => createBhaktiYatraStyles(theme, activeLang),
        [theme, activeLang],
    );

    const [progress, setProgress] = useState<MalaProgressData>(DEFAULT_MALA_PROGRESS);
    const [isUpdating, setIsUpdating] = useState<boolean>(false);
    const [statusNote, setStatusNote] = useState<string>('');

    const progressRef = useRef<MalaProgressData>(progress);
    progressRef.current = progress;

    const syncData = useCallback(async () => {
        const stored = await loadMalaProgress();
        setProgress(stored);
    }, []);

    useEffect(() => {
        void syncData();
        const unsub = subscribeMalaProgress(next => {
            setProgress(next);
        });
        return () => {
            unsub?.();
        };
    }, [syncData]);

    useFocusEffect(
        useCallback(() => {
            void syncData();
        }, [syncData]),
    );

    const activeWeekKey = getCurrentWeekKey();
    const currentStreak =
        progress.streakDays ??
        (progress.totalMalas > 0 || progress.count > 0 ? 1 : 0);
    const bestStreak = Math.max(
        progress.bestStreakDays ?? currentStreak,
        currentStreak,
    );
    const restoresUsed =
        progress.restoreWeekKey === activeWeekKey
            ? (progress.streakRestoresUsed ?? 0)
            : 0;
    const canRestoreMore = restoresUsed < MAX_RESTORES_PER_WEEK;

    const applyStreakUpdate = useCallback(
        async (targetStreak: number, isMissedRestore: boolean) => {
            if (isUpdating) {
                return;
            }

            if (!canRestoreMore) {
                setStatusNote(t('bhaktiYatra.repairLimitMsg'));
                return;
            }

            setIsUpdating(true);
            setStatusNote('');

            try {
                const latest = progressRef.current;
                const latestStreak =
                    latest.streakDays ??
                    (latest.totalMalas > 0 || latest.count > 0 ? 1 : 0);
                const latestBest = Math.max(
                    latest.bestStreakDays ?? latestStreak,
                    latestStreak,
                );
                const latestUsed =
                    latest.restoreWeekKey === activeWeekKey
                        ? (latest.streakRestoresUsed ?? 0)
                        : 0;

                const baseStreak = isMissedRestore
                    ? Math.max(latestStreak, latestBest > 0 ? latestBest : 0)
                    : latestStreak;
                const nextStreak = Math.max(baseStreak + 1, targetStreak);
                const nextBest = Math.max(latestBest, nextStreak);
                const nextUsed = latestUsed + 1;

                const saved = await saveMalaProgress({
                    ...latest,
                    streakDays: nextStreak,
                    bestStreakDays: nextBest,
                    streakBroken: false,
                    streakRestoresUsed: nextUsed,
                    restoreWeekKey: activeWeekKey,
                    lastJapDate: getTodayKey(),
                });

                setProgress(saved);
                setStatusNote(t('bhaktiYatra.repairSuccessMsg'));
            } finally {
                setIsUpdating(false);
            }
        },
        [isUpdating, canRestoreMore, t, activeWeekKey],
    );

    const handleRestoreOrAddStreak = useCallback(() => {
        void applyStreakUpdate(currentStreak + 1, Boolean(progress.streakBroken));
    }, [applyStreakUpdate, currentStreak, progress.streakBroken]);

    const handleAddMilestone = useCallback(
        (milestone: MilestoneConfig) => {
            if (currentStreak >= milestone.daysRequired) {
                return;
            }
            const gap = milestone.daysRequired - currentStreak;
            if (gap <= 0 || gap > MAX_BOOST_GAP_DAYS) {
                return;
            }
            void applyStreakUpdate(milestone.daysRequired, false);
        },
        [currentStreak, applyStreakUpdate],
    );

    const handleBackPress = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    const unlockedMilestonesCount = useMemo(
        () => MILESTONES.filter(m => currentStreak >= m.daysRequired).length,
        [currentStreak],
    );

    const activeDaysInWeek = Math.min(Math.max(currentStreak, 0), 7);
    const isActionDisabled = isUpdating || !canRestoreMore;
    const daysUnitText = t('bhaktiYatra.daysUnit');
    const flameIconColor = palette.warning ?? palette.secondary;
    const whiteIconColor = palette.white;
    const unlockedIconColor = palette.primary;
    const lockedIconColor = palette.textSecondary;

    return (
        <View style={styles.screen}>
            <AppHeader
                variant="back"
                title={t('bhaktiYatra.headerTitle')}
                onBackPress={handleBackPress}
                showBadge={false}
                showSettingsIcon={false}
            />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Streak Card */}
                <View style={styles.heroCard}>
                    <View style={styles.flameCircle}>
                        <FireSolidIcon size={34} color={flameIconColor} />
                    </View>

                    <Text style={styles.heroLabel}>{t('bhaktiYatra.currentStreak')}</Text>
                    <Text style={styles.heroValue}>
                        {currentStreak} {daysUnitText}
                    </Text>

                    <View style={styles.statsRow}>
                        <View style={styles.statBox}>
                            <Text style={styles.statLabel}>{t('bhaktiYatra.bestStreak')}</Text>
                            <Text style={styles.statValue}>
                                {bestStreak} {daysUnitText}
                            </Text>
                        </View>

                        <View style={styles.statDivider} />

                        <View style={styles.statBox}>
                            <Text style={styles.statLabel}>{t('bhaktiYatra.milestonesTitle')}</Text>
                            <Text style={styles.statValue}>
                                {unlockedMilestonesCount}/{MILESTONES.length}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Missed Streak Restore / Add Card */}
                <View style={styles.repairCard}>
                    <View style={styles.repairTextWrap}>
                        <Text style={styles.repairTitle}>{t('bhaktiYatra.repairBannerTitle')}</Text>
                        <Text style={styles.repairSubtitle}>{t('bhaktiYatra.repairBannerSub')}</Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.repairBtn,
                            isActionDisabled && styles.actionDisabled,
                        ]}
                        onPress={handleRestoreOrAddStreak}
                        activeOpacity={0.82}
                        disabled={isActionDisabled}
                    >
                        <PlusCircleIcon size={18} color={whiteIconColor} />
                        <Text style={styles.repairBtnText}>{t('bhaktiYatra.repairCta')}</Text>
                    </TouchableOpacity>
                </View>

                {!!statusNote && (
                    <View style={styles.statusBanner}>
                        <Text style={styles.statusBannerText}>{statusNote}</Text>
                    </View>
                )}

                {/* Weekly Sadhna Strip */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>{t('bhaktiYatra.weeklyTitle')}</Text>
                    <View style={styles.weekRow}>
                        {WEEK_DAY_KEYS.map((dayKey, idx) => {
                            const completed = idx < activeDaysInWeek;
                            return (
                                <View key={dayKey} style={styles.dayCol}>
                                    <View
                                        style={[
                                            styles.dayCircle,
                                            completed && styles.dayCircleActive,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.dayCircleText,
                                                completed && styles.dayCircleTextActive,
                                            ]}
                                        >
                                            {completed ? '✓' : '•'}
                                        </Text>
                                    </View>
                                    <Text style={styles.dayLabel} numberOfLines={1}>
                                        {t(dayKey)}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Milestones List */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>{t('bhaktiYatra.milestonesTitle')}</Text>

                    {MILESTONES.map(item => {
                        const unlocked = currentStreak >= item.daysRequired;
                        const gap = item.daysRequired - currentStreak;
                        const canAddForMilestone =
                            !unlocked && gap > 0 && gap <= MAX_BOOST_GAP_DAYS;

                        return (
                            <View
                                key={item.id}
                                style={[
                                    styles.milestoneRow,
                                    unlocked && styles.milestoneRowUnlocked,
                                ]}
                            >
                                <View style={styles.milestoneIconWrap}>
                                    {unlocked ? (
                                        <CheckCircleIcon size={24} color={unlockedIconColor} />
                                    ) : (
                                        <LockClosedIcon size={22} color={lockedIconColor} />
                                    )}
                                </View>

                                <View style={styles.milestoneInfo}>
                                    <Text style={styles.milestoneTitle}>{t(item.titleKey)}</Text>
                                    <Text style={styles.milestoneSub}>{t(item.subtitleKey)}</Text>
                                </View>

                                <View style={[styles.milestoneBadge, styles.milestoneBadgeNoShrink]}>
                                    <Text
                                        style={styles.milestoneBadgeText}
                                        numberOfLines={1}
                                    >
                                        {item.daysRequired} {daysUnitText}
                                    </Text>
                                </View>

                                {canAddForMilestone && (
                                    <TouchableOpacity
                                        style={[
                                            styles.repairBtn,
                                            styles.milestoneBtnNoShrink,
                                            isActionDisabled && styles.actionDisabled,
                                        ]}
                                        onPress={() => handleAddMilestone(item)}
                                        activeOpacity={0.82}
                                        disabled={isActionDisabled}
                                    >
                                        <PlusCircleIcon size={16} color={whiteIconColor} />
                                        <Text
                                            style={styles.repairBtnText}
                                            numberOfLines={1}
                                        >
                                            {t('bhaktiYatra.repairCta')}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </View>
    );
};

export default memo(DivyaBhaktiYatra);