import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    loadMalaProgress,
    MALA_PROGRESS_STORAGE_KEY,
    saveMalaProgress,
    subscribeMalaProgress,
} from '@/utils/malaStorage';
import {
    getMantraProgress,
    saveMantraProgress,
} from '@/utils/mantraStorage';

const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';
const DEFAULT_BEADS = 108;
const BEADS_PER_MALA = 108;

interface UseRudrakshaProgressParams {
    mantraId?: string;
    initialBeads?: number;
    count?: number;
}

const parsePositiveInt = (raw: string | null): number | null => {
    if (!raw) {
        return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
};

export const useRudrakshaProgress = ({
    mantraId = 'radhe-radhe',
    initialBeads = DEFAULT_BEADS,
    count: externalCount,
}: UseRudrakshaProgressParams = {}) => {
    const initialSafeCount =
        typeof externalCount === 'number' && Number.isFinite(externalCount)
            ? Math.max(0, Math.floor(externalCount))
            : 0;

    const [count, setCount] = useState<number>(initialSafeCount);
    const [completedMalas, setCompletedMalas] = useState<number>(0);
    const [totalJap, setTotalJap] = useState<number>(0);
    const [targetBeads, setTargetBeads] = useState<number>(
        initialBeads > 0 ? Math.floor(initialBeads) : DEFAULT_BEADS,
    );
    const [isHydrated, setIsHydrated] = useState<boolean>(false);

    const isSelfWritingRef = useRef<boolean>(false);
    const prevExternalCountRef = useRef<number | undefined>(externalCount);

    const latestStateRef = useRef({
        count,
        completedMalas,
        totalJap,
        targetBeads,
    });
    latestStateRef.current = {
        count,
        completedMalas,
        totalJap,
        targetBeads,
    };

    const persistProgress = useCallback(
        (
            nextCount: number,
            nextCompletedMalas: number,
            nextTotalJap: number,
            nextTargetBeads: number,
        ) => {
            isSelfWritingRef.current = true;

            void saveMantraProgress(mantraId, {
                count: nextCount,
                completedMalas: nextCompletedMalas,
                totalJap: nextTotalJap,
            }).catch(() => undefined);

            void saveMalaProgress({
                count: nextCount,
                targetCount: nextTargetBeads,
                completedRounds: nextCompletedMalas,
                totalMalas: nextCompletedMalas,
            })
                .catch(() => undefined)
                .finally(() => {
                    isSelfWritingRef.current = false;
                });
        },
        [mantraId],
    );

    useEffect(() => {
        let active = true;

        const hydrate = async () => {
            try {
                const [malaData, mantraData, rawGoal] = await Promise.all([
                    loadMalaProgress(),
                    getMantraProgress(mantraId),
                    AsyncStorage.getItem(GOAL_STORAGE_KEY),
                ]);

                if (!active) {
                    return;
                }

                const parsedGoal = parsePositiveInt(rawGoal);
                const resolvedTarget =
                    parsedGoal ??
                    (malaData.targetCount > 0
                        ? malaData.targetCount
                        : initialBeads > 0
                            ? Math.floor(initialBeads)
                            : DEFAULT_BEADS);

                setTargetBeads(resolvedTarget);

                const baseHydratedCount =
                    typeof externalCount === 'number' && Number.isFinite(externalCount)
                        ? Math.max(0, Math.floor(externalCount))
                        : mantraData.count > 0
                            ? mantraData.count
                            : malaData.count;

                const normalizedCount =
                    baseHydratedCount >= resolvedTarget ? 0 : baseHydratedCount;

                const hydratedMalas = Math.max(
                    mantraData.completedMalas,
                    malaData.totalMalas,
                    Math.floor(normalizedCount / BEADS_PER_MALA),
                );
                const hydratedJap = Math.max(
                    mantraData.totalJap,
                    hydratedMalas * BEADS_PER_MALA + normalizedCount,
                );

                setCount(normalizedCount);
                setCompletedMalas(hydratedMalas);
                setTotalJap(hydratedJap);
            } catch {
                // Keep defaults on hydration failure
            } finally {
                if (active) {
                    setIsHydrated(true);
                }
            }
        };

        void hydrate();

        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mantraId, initialBeads]);

    useEffect(() => {
        if (typeof externalCount !== 'number' || !Number.isFinite(externalCount)) {
            return;
        }
        const safeExt = Math.max(0, Math.floor(externalCount));
        if (prevExternalCountRef.current === safeExt) {
            return;
        }
        prevExternalCountRef.current = safeExt;

        const {
            completedMalas: prevMalas,
            totalJap: prevJap,
            targetBeads: currentTarget,
        } = latestStateRef.current;

        const normalizedCount = safeExt >= currentTarget ? 0 : safeExt;
        const delta = safeExt - count;
        const nextJap = delta > 0 ? prevJap + delta : prevJap;
        const nextMalas = Math.max(
            prevMalas,
            Math.floor(normalizedCount / BEADS_PER_MALA),
        );

        latestStateRef.current = {
            count: normalizedCount,
            completedMalas: nextMalas,
            totalJap: nextJap,
            targetBeads: currentTarget,
        };

        setCount(normalizedCount);
        setCompletedMalas(nextMalas);
        setTotalJap(nextJap);
    }, [externalCount, count]);

    useEffect(() => {
        const unsubscribe = subscribeMalaProgress(nextData => {
            if (isSelfWritingRef.current) {
                return;
            }
            if (typeof nextData.targetCount === 'number' && nextData.targetCount > 0) {
                setTargetBeads(nextData.targetCount);
            }
        });

        return unsubscribe;
    }, []);

    const incrementBead = useCallback(() => {
        const {
            count: prevCount,
            completedMalas: prevMalas,
            totalJap: prevJap,
            targetBeads: currentTarget,
        } = latestStateRef.current;

        const safeTarget = currentTarget > 0 ? currentTarget : DEFAULT_BEADS;
        const rawNext = prevCount + 1;
        const completedOneMala = rawNext % BEADS_PER_MALA === 0;
        const reachedTarget = rawNext >= safeTarget;

        const nextCount = reachedTarget ? 0 : rawNext;
        const nextMalas = completedOneMala ? prevMalas + 1 : prevMalas;
        const nextJap = prevJap + 1;

        latestStateRef.current = {
            count: nextCount,
            completedMalas: nextMalas,
            totalJap: nextJap,
            targetBeads: safeTarget,
        };

        setCount(nextCount);
        setCompletedMalas(nextMalas);
        setTotalJap(nextJap);

        persistProgress(nextCount, nextMalas, nextJap, safeTarget);
    }, [persistProgress]);

    const decrementBead = useCallback(() => {
        const {
            count: prevCount,
            completedMalas: prevMalas,
            totalJap: prevJap,
            targetBeads: currentTarget,
        } = latestStateRef.current;

        if (prevCount <= 0) {
            return;
        }

        const nextCount = prevCount - 1;
        const nextJap = Math.max(0, prevJap - 1);

        latestStateRef.current = {
            count: nextCount,
            completedMalas: prevMalas,
            totalJap: nextJap,
            targetBeads: currentTarget,
        };

        setCount(nextCount);
        setTotalJap(nextJap);

        persistProgress(nextCount, prevMalas, nextJap, currentTarget);
    }, [persistProgress]);

    const resetBeads = useCallback(() => {
        const currentTarget = latestStateRef.current.targetBeads;
        latestStateRef.current = {
            count: 0,
            completedMalas: 0,
            totalJap: 0,
            targetBeads: currentTarget,
        };

        setCount(0);
        setCompletedMalas(0);
        setTotalJap(0);

        persistProgress(0, 0, 0, currentTarget);
    }, [persistProgress]);

    return {
        count,
        completedMalas,
        totalJap,
        targetBeads,
        isHydrated,
        incrementBead,
        decrementBead,
        resetBeads,
        storageKey: MALA_PROGRESS_STORAGE_KEY,
    };
};

export default useRudrakshaProgress;