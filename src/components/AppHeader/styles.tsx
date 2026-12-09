
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

const useAppHeaderStyles = (
    isRTL: boolean,
    theme: ThemeType,
    language: string,
) => {
    return useMemo(() => {
        const palette = Colors[theme];

        return StyleSheet.create({
            container: {
                height: verticalScale(40),
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: palette.white,
            },

            iconButton: {
                width: moderateScale(42),
                height: moderateScale(42),
                alignItems: 'center',
                justifyContent: 'center',
            },

            titleContainer: {
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
            },

            title: {
                fontSize: moderateScale(20),
                fontWeight: '700',
                color: palette.purple,
                textAlign: 'center',
            },
        });
    }, [isRTL, theme, language]);
};

export default useAppHeaderStyles;
