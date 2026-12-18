
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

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

const GOAL_STORAGE_KEY =
    '@radha_naam_jap_daily_goal_v1';

const DEFAULT_BEADS = 108;
const BEADS_PER_MALA = 108;

interface UseRudrakshaProgressParams {
    mantraId?: string;
    initialBeads?: number;
    count?: number;
}

interface RudrakshaProgressState {
    count: number;
    completedMalas: number;
    totalJap: number;
    targetBeads: number;
}

const parsePositiveInt = (
    raw: string | null,
): number | null => {
    if (!raw) {
        return null;
    }

    const parsed = Number(raw);

    return Number.isFinite(parsed) && parsed > 0
        ? Math.floor(parsed)
        : null;
};

const normalizeCount = (
    value: number,
    target: number,
): number => {
    const safeCount = Math.max(0, Math.floor(value));

    return safeCount >= target ? 0 : safeCount;
};

const getSafeTarget = (
    value: number,
): number => {
    return Number.isFinite(value) && value > 0
        ? Math.floor(value)
        : DEFAULT_BEADS;
};

export const useRudrakshaProgress = ({
    mantraId = 'radhe-radhe',
    initialBeads = DEFAULT_BEADS,
    count: externalCount,
}: UseRudrakshaProgressParams = {}) => {
    const safeInitialTarget = getSafeTarget(initialBeads);

    const initialSafeCount =
        typeof externalCount === 'number' &&
            Number.isFinite(externalCount)
            ? Math.max(0, Math.floor(externalCount))
            : 0;

    const [count, setCount] = useState<number>(
        initialSafeCount,
    );

    const [completedMalas, setCompletedMalas] =
        useState<number>(0);

    const [totalJap, setTotalJap] = useState<number>(0);

    const [targetBeads, setTargetBeads] =
        useState<number>(safeInitialTarget);

    const [isHydrated, setIsHydrated] =
        useState<boolean>(false);

    const isMountedRef = useRef(true);

    const latestStateRef = useRef<RudrakshaProgressState>({
        count: initialSafeCount,
        completedMalas: 0,
        totalJap: 0,
        targetBeads: safeInitialTarget,
    });

    const prevExternalCountRef = useRef<number | undefined>(
        typeof externalCount === 'number' &&
            Number.isFinite(externalCount)
            ? Math.max(0, Math.floor(externalCount))
            : undefined,
    );

    // Keep state and ref synchronized.
    const updateProgressState = useCallback(
        (nextState: RudrakshaProgressState) => {
            latestStateRef.current = nextState;

            setCount(nextState.count);
            setCompletedMalas(nextState.completedMalas);
            setTotalJap(nextState.totalJap);
            setTargetBeads(nextState.targetBeads);
        },
        [],
    );

    // Persist progress in both storage systems.
    const persistProgress = useCallback(
        (
            nextCount: number,
            nextCompletedMalas: number,
            nextTotalJap: number,
            nextTargetBeads: number,
        ) => {
            const safeCount = Math.max(
                0,
                Math.floor(nextCount),
            );

            const safeMalas = Math.max(
                0,
                Math.floor(nextCompletedMalas),
            );

            const safeJap = Math.max(
                0,
                Math.floor(nextTotalJap),
            );

            const safeTarget = getSafeTarget(
                nextTargetBeads,
            );

            void Promise.all([
                saveMantraProgress(mantraId, {
                    count: safeCount,
                    completedMalas: safeMalas,
                    totalJap: safeJap,
                }),

                saveMalaProgress({
                    count: safeCount,
                    targetCount: safeTarget,
                    completedRounds: safeMalas,
                    totalMalas: safeMalas,
                }),
            ]).catch(() => {
                // Ignore storage write errors.
            });
        },
        [mantraId],
    );

    // Initial hydration.
    useEffect(() => {
        let active = true;

        const hydrate = async () => {
            try {
                const [
                    malaData,
                    mantraData,
                    rawGoal,
                ] = await Promise.all([
                    loadMalaProgress(),
                    getMantraProgress(mantraId),
                    AsyncStorage.getItem(GOAL_STORAGE_KEY),
                ]);

                if (!active || !isMountedRef.current) {
                    return;
                }

                const parsedGoal = parsePositiveInt(rawGoal);

                const resolvedTarget = getSafeTarget(
                    parsedGoal ??
                    malaData.targetCount ??
                    safeInitialTarget,
                );

                const baseHydratedCount =
                    typeof externalCount === 'number' &&
                        Number.isFinite(externalCount)
                        ? Math.max(
                            0,
                            Math.floor(externalCount),
                        )
                        : mantraData.count > 0
                            ? mantraData.count
                            : malaData.count;

                const normalizedCount = normalizeCount(
                    baseHydratedCount,
                    resolvedTarget,
                );

                const hydratedMalas = Math.max(
                    mantraData.completedMalas,
                    malaData.totalMalas,
                    Math.floor(
                        normalizedCount / BEADS_PER_MALA,
                    ),
                );

                const hydratedJap = Math.max(
                    mantraData.totalJap,
                    hydratedMalas * BEADS_PER_MALA +
                    normalizedCount,
                );

                updateProgressState({
                    count: normalizedCount,
                    completedMalas: hydratedMalas,
                    totalJap: hydratedJap,
                    targetBeads: resolvedTarget,
                });
            } catch {
                // Keep default values on hydration failure.
            } finally {
                if (active && isMountedRef.current) {
                    setIsHydrated(true);
                }
            }
        };

        void hydrate();

        return () => {
            active = false;
        };
        // Initial hydration runs for the current mantra.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mantraId, safeInitialTarget]);

    // Synchronize externally controlled count.
    useEffect(() => {
        if (
            !isHydrated ||
            typeof externalCount !== 'number' ||
            !Number.isFinite(externalCount)
        ) {
            return;
        }

        const safeExternalCount = Math.max(
            0,
            Math.floor(externalCount),
        );

        if (
            prevExternalCountRef.current ===
            safeExternalCount
        ) {
            return;
        }

        prevExternalCountRef.current = safeExternalCount;

        const current = latestStateRef.current;

        const normalizedCount = normalizeCount(
            safeExternalCount,
            current.targetBeads,
        );

        const delta = safeExternalCount - current.count;

        // Only positive external changes add to cumulative Jap.
        const nextJap =
            delta > 0
                ? current.totalJap + delta
                : current.totalJap;

        const nextMalas = Math.max(
            current.completedMalas,
            Math.floor(
                normalizedCount / BEADS_PER_MALA,
            ),
        );

        updateProgressState({
            count: normalizedCount,
            completedMalas: nextMalas,
            totalJap: nextJap,
            targetBeads: current.targetBeads,
        });
    }, [
        externalCount,
        isHydrated,
        updateProgressState,
    ]);

    // Listen for progress changes from other screens.
    useEffect(() => {
        const unsubscribe = subscribeMalaProgress(
            nextData => {
                if (!isMountedRef.current) {
                    return;
                }

                if (
                    typeof nextData.targetCount !== 'number' ||
                    !Number.isFinite(nextData.targetCount) ||
                    nextData.targetCount <= 0
                ) {
                    return;
                }

                const current = latestStateRef.current;

                const nextTarget = getSafeTarget(
                    nextData.targetCount,
                );

                if (
                    current.targetBeads === nextTarget
                ) {
                    return;
                }

                const nextCount = normalizeCount(
                    current.count,
                    nextTarget,
                );

                updateProgressState({
                    ...current,
                    count: nextCount,
                    targetBeads: nextTarget,
                });
            },
        );

        return unsubscribe;
    }, [updateProgressState]);

    // Increment bead.
    const incrementBead = useCallback(() => {
        const current = latestStateRef.current;

        const safeTarget = getSafeTarget(
            current.targetBeads,
        );

        const rawNext = current.count + 1;

        const completedOneMala =
            rawNext % BEADS_PER_MALA === 0;

        const reachedTarget =
            rawNext >= safeTarget;

        const nextCount = reachedTarget
            ? 0
            : rawNext;

        const nextMalas = completedOneMala
            ? current.completedMalas + 1
            : current.completedMalas;

        const nextJap = current.totalJap + 1;

        const nextState: RudrakshaProgressState = {
            count: nextCount,
            completedMalas: nextMalas,
            totalJap: nextJap,
            targetBeads: safeTarget,
        };

        updateProgressState(nextState);

        persistProgress(
            nextCount,
            nextMalas,
            nextJap,
            safeTarget,
        );
    }, [
        persistProgress,
        updateProgressState,
    ]);

    // Decrement bead.
    const decrementBead = useCallback(() => {
        const current = latestStateRef.current;

        if (current.count <= 0) {
            return;
        }

        const nextCount = current.count - 1;

        const nextJap = Math.max(
            0,
            current.totalJap - 1,
        );

        const nextState: RudrakshaProgressState = {
            ...current,
            count: nextCount,
            totalJap: nextJap,
        };

        updateProgressState(nextState);

        persistProgress(
            nextCount,
            current.completedMalas,
            nextJap,
            current.targetBeads,
        );
    }, [
        persistProgress,
        updateProgressState,
    ]);

    // Reset beads.
    const resetBeads = useCallback(() => {
        const current = latestStateRef.current;

        const nextState: RudrakshaProgressState = {
            count: 0,
            completedMalas: 0,
            totalJap: 0,
            targetBeads: current.targetBeads,
        };

        updateProgressState(nextState);

        persistProgress(
            0,
            0,
            0,
            current.targetBeads,
        );
    }, [
        persistProgress,
        updateProgressState,
    ]);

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
