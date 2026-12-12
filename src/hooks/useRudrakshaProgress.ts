import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveMalaProgress } from '@/utils/malaStorage';
import {
    DEFAULT_RUDRAKSHA_STATE,
    MALA_BEADS_COUNT,
    RUDRAKSHA_STORAGE_KEY,
    StoredRudrakshaState,
} from '@/constants/data';

interface UseRudrakshaProgressParams {
    count: number;
    completedMalas: number;
    totalJap: number;
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    onHydrate: (state: StoredRudrakshaState) => void;
}

export const useRudrakshaProgress = ({
    count,
    completedMalas,
    totalJap,
    soundEnabled,
    vibrationEnabled,
    onHydrate,
}: UseRudrakshaProgressParams) => {
    const [isHydrated, setIsHydrated] = useState<boolean>(false);

    useEffect(() => {
        let mounted = true;

        AsyncStorage.getItem(RUDRAKSHA_STORAGE_KEY)
            .then(raw => {
                if (!raw || !mounted) return;
                const parsed = JSON.parse(raw) as Partial<StoredRudrakshaState>;

                onHydrate({
                    count:
                        typeof parsed.count === 'number' && parsed.count >= 0
                            ? Math.min(parsed.count, MALA_BEADS_COUNT - 1)
                            : DEFAULT_RUDRAKSHA_STATE.count,
                    completedMalas:
                        typeof parsed.completedMalas === 'number' && parsed.completedMalas >= 0
                            ? parsed.completedMalas
                            : DEFAULT_RUDRAKSHA_STATE.completedMalas,
                    totalJap:
                        typeof parsed.totalJap === 'number' && parsed.totalJap >= 0
                            ? parsed.totalJap
                            : DEFAULT_RUDRAKSHA_STATE.totalJap,
                    soundEnabled:
                        typeof parsed.soundEnabled === 'boolean'
                            ? parsed.soundEnabled
                            : DEFAULT_RUDRAKSHA_STATE.soundEnabled,
                    vibrationEnabled:
                        typeof parsed.vibrationEnabled === 'boolean'
                            ? parsed.vibrationEnabled
                            : DEFAULT_RUDRAKSHA_STATE.vibrationEnabled,
                });
            })
            .catch(() => { })
            .finally(() => {
                if (mounted) setIsHydrated(true);
            });

        return () => {
            mounted = false;
        };
    }, [onHydrate]);

    useEffect(() => {
        if (!isHydrated) return;

        const payload: StoredRudrakshaState = {
            count,
            completedMalas,
            totalJap,
            soundEnabled,
            vibrationEnabled,
        };

        const timer = setTimeout(() => {
            AsyncStorage.setItem(RUDRAKSHA_STORAGE_KEY, JSON.stringify(payload)).catch(
                () => { },
            );
            saveMalaProgress({
                count,
                targetCount: MALA_BEADS_COUNT,
                completedRounds: completedMalas,
                totalMalas: completedMalas,
            }).catch(() => { });
        }, 100);

        return () => clearTimeout(timer);
    }, [isHydrated, count, completedMalas, totalJap, soundEnabled, vibrationEnabled]);
};

export default useRudrakshaProgress;