
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

import { Animated } from 'react-native';

const BURST_DISTANCE = -34;
const BURST_DURATION = 650;
const INITIAL_SCALE = 0.92;
const FINAL_SCALE = 1.08;

export const useFloatingBurst = () => {
    const [burstKey, setBurstKey] = useState(0);

    const animOpacity = useRef(
        new Animated.Value(0),
    ).current;

    const animTranslateY = useRef(
        new Animated.Value(0),
    ).current;

    const animScale = useRef(
        new Animated.Value(0.9),
    ).current;

    const animationRef = useRef<Animated.CompositeAnimation | null>(
        null,
    );

    const triggerBurst = useCallback(() => {
        // Stop previous animation before starting another.
        animationRef.current?.stop();

        animOpacity.setValue(1);
        animTranslateY.setValue(0);
        animScale.setValue(INITIAL_SCALE);

        setBurstKey(previous => previous + 1);

        const animation = Animated.parallel([
            Animated.timing(animTranslateY, {
                toValue: BURST_DISTANCE,
                duration: BURST_DURATION,
                useNativeDriver: true,
            }),

            Animated.timing(animScale, {
                toValue: FINAL_SCALE,
                duration: BURST_DURATION,
                useNativeDriver: true,
            }),

            Animated.timing(animOpacity, {
                toValue: 0,
                duration: BURST_DURATION,
                useNativeDriver: true,
            }),
        ]);

        animationRef.current = animation;

        animation.start(({ finished }) => {
            if (animationRef.current === animation) {
                animationRef.current = null;
            }

            if (!finished) {
                return;
            }
        });
    }, [
        animOpacity,
        animTranslateY,
        animScale,
    ]);

    useEffect(() => {
        return () => {
            animationRef.current?.stop();
            animationRef.current = null;
        };
    }, []);

    return {
        burstKey,
        animOpacity,
        animTranslateY,
        animScale,
        triggerBurst,
    };
};
