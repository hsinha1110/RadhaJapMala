import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

const resolveTabFont = (baseLang: string) => {
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariSemiBold;
        case 'ta':
            return FontFamily.NotoSansTamilSemiBold;
        case 'gu':
            return FontFamily.NotoSansGujaratiSemiBold;
        case 'bn':
            return FontFamily.NotoSansBengaliSemiBold;
        case 'en':
        default:
            return FontFamily.InterSemiBold;
    }
};

const useModeTabBarStyles = (theme: ThemeType, language: string) => {
    return useMemo(() => {
        const palette = (Colors[theme] ?? Colors.light) as AppColors;
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const activeFont = resolveTabFont(baseLang);

        return StyleSheet.create({
            container: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: scale(10),
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(10),
                paddingBottom: verticalScale(6),
            },

            tabButton: {
                flex: 1,
                minHeight: verticalScale(40),
                paddingVertical: verticalScale(8),
                paddingHorizontal: scale(12),
                borderRadius: moderateScale(12),
                borderWidth: 1.2,
                borderColor: palette.secondary,
                backgroundColor: palette.cardBg,
                alignItems: 'center',
                justifyContent: 'center',
            },

            tabButtonActive: {
                borderColor: palette.primary,
                backgroundColor: palette.primary,
            },

            tabText: {
                fontFamily: activeFont,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 20 : 18),
                color: palette.textPrimary,
            },

            tabTextActive: {
                color: palette.white ?? '#FFFFFF',
            },
        });
    }, [theme, language]);
};

export default useModeTabBarStyles;