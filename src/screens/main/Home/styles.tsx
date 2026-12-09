import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors } from '@/styles/colors';
import { scale, verticalScale, moderateScale } from '@/styles/scaling';

const useHomeStyles = () => {
    return useMemo(() => {
        const palette = Colors.light;

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },

            content: {
                flex: 1,
                paddingHorizontal: scale(16),
                backgroundColor: palette.white,
            },

            welcomeText: {
                fontSize: moderateScale(18),
                fontWeight: '600',
                color: palette.primary,
            },
        });
    }, []);
};

export default useHomeStyles;