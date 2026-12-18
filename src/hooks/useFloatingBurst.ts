import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

export const useFloatingBurst = () => {
    const [burstKey, setBurstKey] = useState(0);
    const animOpacity = useRef(new Animated.Value(0)).current;
    const animTranslateY = useRef(new Animated.Value(0)).current;
    const animScale = useRef(new Animated.Value(0.9)).current;

    const triggerBurst = useCallback(() => {
        animOpacity.stopAnimation();
        animTranslateY.stopAnimation();
        animScale.stopAnimation();

        animOpacity.setValue(1);
        animTranslateY.setValue(0);
        animScale.setValue(0.92);
        setBurstKey(k => k + 1);

        Animated.parallel([
            Animated.timing(animTranslateY, {
                toValue: -34,
                duration: 650,
                useNativeDriver: true,
            }),
            Animated.timing(animScale, {
                toValue: 1.08,
                duration: 650,
                useNativeDriver: true,
            }),
            Animated.timing(animOpacity, {
                toValue: 0,
                duration: 650,
                useNativeDriver: true,
            }),
        ]).start();
    }, [animOpacity, animScale, animTranslateY]);

    useEffect(() => {
        return () => {
            animOpacity.stopAnimation();
            animTranslateY.stopAnimation();
            animScale.stopAnimation();
        };
    }, [animOpacity, animScale, animTranslateY]);

    return { burstKey, animOpacity, animTranslateY, animScale, triggerBurst };
};