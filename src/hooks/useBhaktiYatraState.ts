
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

import { useFocusEffect } from '@react-navigation/native';

import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    saveMalaProgress,
    subscribeMalaProgress,
} from '@/utils/malaStorage';

import type { MalaProgressData } from '@/utils/malaStorage';

import {
    MAX_BOOST_GAP_DAYS,
    MAX_RESTORES_PER_WEEK,
} from '@/constants/data';

import type { MilestoneConfig } from '@/navigation/types';

import {
    getCurrentWeekKey,
    getTodayKey,
} from '@/utils/bhaktiYatraHelpers';

export const useBhaktiYatraState = (
    translate: (key: string) => string,
) => {
    const [progress, setProgress] = useState<MalaProgressData>(
        DEFAULT_MALA_PROGRESS,
    );

    const [isUpdating, setIsUpdating] = useState(false);
    const [statusNote, setStatusNote] = useState('');

    const progressRef = useRef<MalaProgressData>(progress);
    const updatingRef = useRef(false);
    const isMountedRef = useRef(false);
    const syncSeqRef = useRef(0);

    // Keep the latest progress available to async callbacks.
    progressRef.current = progress;

    // Current week key is recalculated on render.
    const activeWeekKey = getCurrentWeekKey();

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
            syncSeqRef.current += 1;
        };
    }, []);

    const updateProgress = useCallback(
        (nextProgress: MalaProgressData) => {
            progressRef.current = nextProgress;

            if (isMountedRef.current) {
                setProgress(nextProgress);
            }
        },
        [],
    );

    const syncData = useCallback(async () => {
        const sequence = ++syncSeqRef.current;

        try {
            const stored = await loadMalaProgress();

            if (
                !isMountedRef.current ||
                sequence !== syncSeqRef.current
            ) {
                return;
            }

            updateProgress(stored);
        } catch (error) {
            console.error(
                'Failed to load Bhakti Yatra progress:',
                error,
            );
        }
    }, [updateProgress]);

    // Subscribe once to storage changes.
    useEffect(() => {
        const unsubscribe = subscribeMalaProgress(next => {
            syncSeqRef.current += 1;
            updateProgress(next);
        });

        return () => {
            unsubscribe?.();
        };
    }, [updateProgress]);

    // Refresh progress whenever the screen receives focus.
    useFocusEffect(
        useCallback(() => {
            void syncData();
        }, [syncData]),
    );

    const currentStreak =
        progress.streakDays ??
        (progress.totalMalas > 0 || progress.count > 0 ? 1 : 0);

    const bestStreak = Math.max(
        progress.bestStreakDays ?? currentStreak,
        currentStreak,
    );

    const restoresUsed =
        progress.restoreWeekKey === activeWeekKey
            ? progress.streakRestoresUsed ?? 0
            : 0;

    const canRestoreMore =
        restoresUsed < MAX_RESTORES_PER_WEEK;

    const applyStreakUpdate = useCallback(
        async (
            targetStreak: number,
            isMissedRestore: boolean,
        ) => {
            if (updatingRef.current) {
                return;
            }

            const latest = progressRef.current;

            // Recheck the restore limit using latest progress.
            const latestUsed =
                latest.restoreWeekKey === activeWeekKey
                    ? latest.streakRestoresUsed ?? 0
                    : 0;

            if (latestUsed >= MAX_RESTORES_PER_WEEK) {
                setStatusNote(
                    translate('bhaktiYatra.repairLimitMsg'),
                );
                return;
            }

            updatingRef.current = true;

            if (isMountedRef.current) {
                setIsUpdating(true);
                setStatusNote('');
            }

            try {
                const latestStreak =
                    latest.streakDays ??
                    (latest.totalMalas > 0 || latest.count > 0
                        ? 1
                        : 0);

                const latestBest = Math.max(
                    latest.bestStreakDays ?? latestStreak,
                    latestStreak,
                );

                const baseStreak = isMissedRestore
                    ? Math.max(latestStreak, latestBest)
                    : latestStreak;

                const nextStreak = Math.max(
                    baseStreak + 1,
                    targetStreak,
                );

                const saved = await saveMalaProgress({
                    ...latest,
                    streakDays: nextStreak,
                    bestStreakDays: Math.max(
                        latestBest,
                        nextStreak,
                    ),
                    streakBroken: false,
                    streakRestoresUsed: latestUsed + 1,
                    restoreWeekKey: activeWeekKey,
                    lastJapDate: getTodayKey(),
                });

                syncSeqRef.current += 1;
                updateProgress(saved);

                if (isMountedRef.current) {
                    setStatusNote(
                        translate('bhaktiYatra.repairSuccessMsg'),
                    );
                }
            } catch (error) {
                console.error(
                    'Failed to update Bhakti Yatra streak:',
                    error,
                );
            } finally {
                updatingRef.current = false;

                if (isMountedRef.current) {
                    setIsUpdating(false);
                }
            }
        },
        [activeWeekKey, translate, updateProgress],
    );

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

    const handleAddMilestone = useCallback(
        (milestone: MilestoneConfig) => {
            if (currentStreak >= milestone.daysRequired) {
                return;
            }

            const gap = milestone.daysRequired - currentStreak;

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

    return {
        currentStreak,
        bestStreak,
        canRestoreMore,
        isUpdating,
        statusNote,
        handleRestoreOrAddStreak,
        handleAddMilestone,
    };
};
