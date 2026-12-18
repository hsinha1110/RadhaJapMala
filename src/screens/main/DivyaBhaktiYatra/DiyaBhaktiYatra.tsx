
import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    useColorScheme,
} from 'react-native';

import {
    useFocusEffect,
    useNavigation,
} from '@react-navigation/native';

import { useTranslation } from 'react-i18next';

import {
    FireIcon as FireSolidIcon,
    CheckCircleIcon,
} from 'react-native-heroicons/solid';

import { LockClosedIcon } from 'react-native-heroicons/outline';

import AppHeader from '@/components/AppHeader/AppHeader';
import StreakActionButton from '@/components/StreakActionButton/StreakActionButton';

import { Colors } from '@/styles/colors';
import type { AppColors, ThemeType } from '@/styles/colors';

import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    saveMalaProgress,
    subscribeMalaProgress,
} from '@/utils/malaStorage';

import type { MalaProgressData } from '@/utils/malaStorage';

import createBhaktiYatraStyles from './styles';

import {
    MAX_BOOST_GAP_DAYS,
    MAX_RESTORES_PER_WEEK,
    MILESTONES,
    WEEK_DAY_KEYS,
} from '@/constants/data';

import type { MilestoneConfig } from '@/navigation/types';

const SUPPORTED_LANGS = new Set([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase();

    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const getCurrentWeekKey = (date = new Date()): string => {
    const utcDate = new Date(
        Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
        ),
    );

    const dayNum = utcDate.getUTCDay() || 7;

    utcDate.setUTCDate(
        utcDate.getUTCDate() + 4 - dayNum,
    );

    const yearStart = new Date(
        Date.UTC(utcDate.getUTCFullYear(), 0, 1),
    );

    const weekNo = Math.ceil(
        (
            (utcDate.getTime() - yearStart.getTime()) /
            86400000 +
            1
        ) / 7,
    );

    return `${utcDate.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

const getTodayKey = (date = new Date()): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

interface MilestoneRowProps {
    item: MilestoneConfig;
    currentStreak: number;
    daysUnitText: string;
    repairCtaText: string;
    isActionDisabled: boolean;
    unlockedIconColor: string;
    lockedIconColor: string;
    whiteIconColor: string;
    styles: ReturnType<typeof createBhaktiYatraStyles>;
    translate: (key: string) => string;
    onAddMilestone: (milestone: MilestoneConfig) => void;
}

const MilestoneRow = memo<MilestoneRowProps>(
    ({
        item,
        currentStreak,
        daysUnitText,
        repairCtaText,
        isActionDisabled,
        unlockedIconColor,
        lockedIconColor,
        whiteIconColor,
        styles,
        translate,
        onAddMilestone,
    }) => {
        const unlocked =
            currentStreak >= item.daysRequired;

        const gap =
            item.daysRequired - currentStreak;

        const canAdd =
            !unlocked &&
            gap > 0 &&
            gap <= MAX_BOOST_GAP_DAYS;

        const handlePress = useCallback(() => {
            onAddMilestone(item);
        }, [onAddMilestone, item]);

        return (
            <View
                style={[
                    styles.milestoneRow,
                    unlocked && styles.milestoneRowUnlocked,
                ]}
            >
                <View
                    style={[
                        styles.milestoneIconWrap,
                        unlocked && styles.milestoneIconWrapUnlocked,
                        unlocked && {
                            backgroundColor: unlockedIconColor,
                        },
                    ]}
                >
                    {unlocked ? (
                        <CheckCircleIcon
                            size={20}
                            color={whiteIconColor}
                        />
                    ) : (
                        <LockClosedIcon
                            size={22}
                            color={lockedIconColor}
                        />
                    )}
                </View>

                <View style={styles.milestoneInfo}>
                    <Text style={styles.milestoneTitle}>
                        {translate(item.titleKey)}
                    </Text>

                    <Text style={styles.milestoneSub}>
                        {translate(item.subtitleKey)}
                    </Text>
                </View>

                <View
                    style={[
                        styles.milestoneBadge,
                        styles.milestoneBadgeNoShrink,
                    ]}
                >
                    <Text
                        style={styles.milestoneBadgeText}
                        numberOfLines={1}
                    >
                        {item.daysRequired} {daysUnitText}
                    </Text>
                </View>

                {canAdd && (
                    <StreakActionButton
                        label={repairCtaText}
                        onPress={handlePress}
                        disabled={isActionDisabled}
                        iconColor={whiteIconColor}
                        iconSize={16}
                        buttonStyle={[
                            styles.repairBtn,
                            styles.milestoneBtnNoShrink,
                        ]}
                        disabledStyle={styles.actionDisabled}
                        textStyle={styles.repairBtnText}
                    />
                )}
            </View>
        );
    },
);

MilestoneRow.displayName = 'MilestoneRow';

const DivyaBhaktiYatra: React.FC = () => {
    const navigation = useNavigation();
    const { t, i18n } = useTranslation();

    const colorScheme = useColorScheme();

    const theme: ThemeType =
        colorScheme === 'dark' ? 'dark' : 'light';

    const palette: AppColors = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const activeLang = normalizeLang(
        i18n.resolvedLanguage || i18n.language,
    );

    const styles = useMemo(
        () => createBhaktiYatraStyles(theme, activeLang),
        [theme, activeLang],
    );

    const tr = useCallback(
        (key: string): string =>
            String(t(key, { lng: activeLang })),
        [t, activeLang],
    );

    // Progress state
    const [progress, setProgress] = useState<MalaProgressData>(
        DEFAULT_MALA_PROGRESS,
    );

    const [isUpdating, setIsUpdating] = useState(false);
    const [statusNote, setStatusNote] = useState('');

    const [activeWeekKey, setActiveWeekKey] = useState(
        () => getCurrentWeekKey(),
    );

    // Refs
    const progressRef = useRef<MalaProgressData>(
        DEFAULT_MALA_PROGRESS,
    );

    const updatingRef = useRef(false);
    const isMountedRef = useRef(true);
    const syncSeqRef = useRef(0);

    // Keep ref and state synchronized.
    const updateProgress = useCallback(
        (next: MalaProgressData) => {
            progressRef.current = next;

            if (isMountedRef.current) {
                setProgress(next);
            }
        },
        [],
    );

    // Component lifecycle.
    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
            syncSeqRef.current += 1;
        };
    }, []);

    // Load latest progress.
    const syncData = useCallback(async () => {
        const seq = ++syncSeqRef.current;

        try {
            const stored = await loadMalaProgress();

            if (
                isMountedRef.current &&
                seq === syncSeqRef.current
            ) {
                updateProgress(stored);
            }
        } catch {
            // Preserve current progress if storage read fails.
        }
    }, [updateProgress]);

    // Subscribe to progress changes from other screens.
    useEffect(() => {
        const unsubscribe = subscribeMalaProgress(next => {
            syncSeqRef.current += 1;
            updateProgress(next);
        });

        return () => {
            unsubscribe?.();
        };
    }, [updateProgress]);

    // Refresh when screen gets focus.
    useFocusEffect(
        useCallback(() => {
            setActiveWeekKey(getCurrentWeekKey());
            void syncData();

            return undefined;
        }, [syncData]),
    );

    // Streak calculations.
    const currentStreak =
        progress.streakDays ??
        (
            progress.totalMalas > 0 || progress.count > 0
                ? 1
                : 0
        );

    const bestStreak = Math.max(
        progress.bestStreakDays ?? currentStreak,
        currentStreak,
    );

    const restoresUsed =
        progress.restoreWeekKey === activeWeekKey
            ? (progress.streakRestoresUsed ?? 0)
            : 0;

    const canRestoreMore =
        restoresUsed < MAX_RESTORES_PER_WEEK;

    // Update streak safely.
    const applyStreakUpdate = useCallback(
        async (
            targetStreak: number,
            isMissedRestore: boolean,
        ) => {
            if (updatingRef.current) {
                return;
            }

            updatingRef.current = true;

            if (isMountedRef.current) {
                setIsUpdating(true);
                setStatusNote('');
            }

            try {
                const latest = progressRef.current;

                const latestStreak =
                    latest.streakDays ??
                    (
                        latest.totalMalas > 0 ||
                            latest.count > 0
                            ? 1
                            : 0
                    );

                const latestBest = Math.max(
                    latest.bestStreakDays ?? latestStreak,
                    latestStreak,
                );

                const latestUsed =
                    latest.restoreWeekKey === activeWeekKey
                        ? (latest.streakRestoresUsed ?? 0)
                        : 0;

                // Always check the latest weekly restore limit.
                if (
                    latestUsed >= MAX_RESTORES_PER_WEEK
                ) {
                    if (isMountedRef.current) {
                        setStatusNote(
                            tr('bhaktiYatra.repairLimitMsg'),
                        );
                    }

                    return;
                }

                const baseStreak = isMissedRestore
                    ? Math.max(latestStreak, latestBest)
                    : latestStreak;

                const nextStreak = Math.max(
                    baseStreak + 1,
                    targetStreak,
                );

                const nextBest = Math.max(
                    latestBest,
                    nextStreak,
                );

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

                syncSeqRef.current += 1;
                updateProgress(saved);

                if (isMountedRef.current) {
                    setStatusNote(
                        tr('bhaktiYatra.repairSuccessMsg'),
                    );
                }
            } catch {
                if (isMountedRef.current) {
                    setStatusNote(tr('common.error'));
                }
            } finally {
                updatingRef.current = false;

                if (isMountedRef.current) {
                    setIsUpdating(false);
                }
            }
        },
        [tr, activeWeekKey, updateProgress],
    );

    // Restore or add one streak day.
    const handleRestoreOrAddStreak = useCallback(() => {
        void applyStreakUpdate(
            currentStreak + 1,
            Boolean(progress.streakBroken),
        );
    }, [
        applyStreakUpdate,
        currentStreak,
        progress.streakBroken,
    ]);

    // Add milestone.
    const handleAddMilestone = useCallback(
        (milestone: MilestoneConfig) => {
            if (
                currentStreak >= milestone.daysRequired
            ) {
                return;
            }

            const gap =
                milestone.daysRequired - currentStreak;

            if (
                gap <= 0 ||
                gap > MAX_BOOST_GAP_DAYS
            ) {
                return;
            }

            void applyStreakUpdate(
                milestone.daysRequired,
                false,
            );
        },
        [currentStreak, applyStreakUpdate],
    );

    const handleBackPress = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    // Derived values.
    const unlockedMilestonesCount = useMemo(
        () =>
            MILESTONES.filter(
                milestone =>
                    currentStreak >= milestone.daysRequired,
            ).length,
        [currentStreak],
    );

    const activeDaysInWeek = Math.min(
        Math.max(currentStreak, 0),
        7,
    );

    const isActionDisabled =
        isUpdating || !canRestoreMore;

    const daysUnitText = tr('bhaktiYatra.daysUnit');
    const repairCtaText = tr('bhaktiYatra.repairCta');

    const iconColors = useMemo(
        () => ({
            flame: palette.warning ?? palette.secondary,
            white: palette.white,
            unlocked:
                palette.purpleVelvet ??
                palette.purple ??
                palette.primary,
            locked: palette.textSecondary,
        }),
        [palette],
    );

    return (
        <View style={styles.screen}>
            <AppHeader
                variant="back"
                title={tr('bhaktiYatra.headerTitle')}
                gradientKey="settings"
                theme={theme}
                onBackPress={handleBackPress}
                showBadge={false}
                showSettingsIcon={false}
                language={activeLang}
            />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero card */}
                <View style={styles.heroCard}>
                    <View style={styles.flameCircle}>
                        <FireSolidIcon
                            size={34}
                            color={iconColors.flame}
                        />
                    </View>

                    <Text style={styles.heroLabel}>
                        {tr('bhaktiYatra.currentStreak')}
                    </Text>

                    <Text
                        style={styles.heroValue}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.8}
                    >
                        {currentStreak} {daysUnitText}
                    </Text>

                    <View style={styles.statsRow}>
                        <View style={styles.statBox}>
                            <Text style={styles.statLabel}>
                                {tr('bhaktiYatra.bestStreak')}
                            </Text>

                            <Text style={styles.statValue}>
                                {bestStreak} {daysUnitText}
                            </Text>
                        </View>

                        <View style={styles.statDivider} />

                        <View style={styles.statBox}>
                            <Text style={styles.statLabel}>
                                {tr('bhaktiYatra.milestonesTitle')}
                            </Text>

                            <Text style={styles.statValue}>
                                {unlockedMilestonesCount}/{MILESTONES.length}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Repair card */}
                <View style={styles.repairCard}>
                    <View style={styles.repairTextWrap}>
                        <Text style={styles.repairTitle}>
                            {tr('bhaktiYatra.repairBannerTitle')}
                        </Text>

                        <Text style={styles.repairSubtitle}>
                            {tr('bhaktiYatra.repairBannerSub')}
                        </Text>
                    </View>

                    <StreakActionButton
                        label={repairCtaText}
                        onPress={handleRestoreOrAddStreak}
                        disabled={isActionDisabled}
                        iconColor={iconColors.white}
                        iconSize={18}
                        buttonStyle={styles.repairBtn}
                        disabledStyle={styles.actionDisabled}
                        textStyle={styles.repairBtnText}
                    />
                </View>

                {/* Status message */}
                {!!statusNote && (
                    <View style={styles.statusBanner}>
                        <Text style={styles.statusBannerText}>
                            {statusNote}
                        </Text>
                    </View>
                )}

                {/* Weekly progress */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>
                        {tr('bhaktiYatra.weeklyTitle')}
                    </Text>

                    <View style={styles.weekRow}>
                        {WEEK_DAY_KEYS.map((dayKey, idx) => {
                            const completed =
                                idx < activeDaysInWeek;

                            return (
                                <View
                                    key={dayKey}
                                    style={styles.dayCol}
                                >
                                    <View
                                        style={[
                                            styles.dayCircle,
                                            completed &&
                                            styles.dayCircleActive,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.dayCircleText,
                                                completed &&
                                                styles.dayCircleTextActive,
                                            ]}
                                        >
                                            {completed ? '✓' : '•'}
                                        </Text>
                                    </View>

                                    <Text
                                        style={styles.dayLabel}
                                        numberOfLines={1}
                                    >
                                        {tr(dayKey)}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Milestones */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>
                        {tr('bhaktiYatra.milestonesTitle')}
                    </Text>

                    {MILESTONES.map(item => (
                        <MilestoneRow
                            key={item.id}
                            item={item}
                            currentStreak={currentStreak}
                            daysUnitText={daysUnitText}
                            repairCtaText={repairCtaText}
                            isActionDisabled={isActionDisabled}
                            unlockedIconColor={iconColors.unlocked}
                            lockedIconColor={iconColors.locked}
                            whiteIconColor={iconColors.white}
                            styles={styles}
                            translate={tr}
                            onAddMilestone={handleAddMilestone}
                        />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

DivyaBhaktiYatra.displayName = 'DivyaBhaktiYatra';

export default memo(DivyaBhaktiYatra);
