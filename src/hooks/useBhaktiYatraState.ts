import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    MalaProgressData,
    saveMalaProgress,
    subscribeMalaProgress,
} from '@/utils/malaStorage';
import { MAX_BOOST_GAP_DAYS, MAX_RESTORES_PER_WEEK } from '@/constants/data';
import { MilestoneConfig } from '@/navigation/types';
import { getCurrentWeekKey, getTodayKey } from '@/utils/bhaktiYatraHelpers';

export const useBhaktiYatraState = (translate: (key: string) => string) => {
    const [progress, setProgress] = useState<MalaProgressData>(
        DEFAULT_MALA_PROGRESS,
    );
    const [isUpdating, setIsUpdating] = useState(false);
    const [statusNote, setStatusNote] = useState('');

    const progressRef = useRef<MalaProgressData>(progress);
    progressRef.current = progress;
    const updatingRef = useRef(false);
    const isMountedRef = useRef(true);
    const syncSeqRef = useRef(0);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const syncData = useCallback(async () => {
        const seq = ++syncSeqRef.current;
        const stored = await loadMalaProgress();
        if (isMountedRef.current && seq === syncSeqRef.current) {
            setProgress(stored);
        }
    }, []);

    useEffect(() => {
        void syncData();
        const unsub = subscribeMalaProgress(next => {
            syncSeqRef.current += 1;
            if (isMountedRef.current) {
                setProgress(next);
            }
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

    const activeWeekKey = useMemo(() => getCurrentWeekKey(), []);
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
            if (updatingRef.current) {
                return;
            }
            if (!canRestoreMore) {
                setStatusNote(translate('bhaktiYatra.repairLimitMsg'));
                return;
            }

            updatingRef.current = true;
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

                const saved = await saveMalaProgress({
                    ...latest,
                    streakDays: nextStreak,
                    bestStreakDays: Math.max(latestBest, nextStreak),
                    streakBroken: false,
                    streakRestoresUsed: latestUsed + 1,
                    restoreWeekKey: activeWeekKey,
                    lastJapDate: getTodayKey(),
                });

                syncSeqRef.current += 1;
                if (isMountedRef.current) {
                    setProgress(saved);
                    setStatusNote(translate('bhaktiYatra.repairSuccessMsg'));
                }
            } finally {
                updatingRef.current = false;
                if (isMountedRef.current) {
                    setIsUpdating(false);
                }
            }
        },
        [canRestoreMore, translate, activeWeekKey],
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