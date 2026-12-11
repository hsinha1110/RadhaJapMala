import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';
import { AppColors, Colors } from '@/styles/colors';

export type ModeTabTheme = keyof typeof Colors;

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

const useModeTabBarStyles = (theme: ModeTabTheme, language: string) => {
    return useMemo(() => {
        const safeTheme: ModeTabTheme =
            theme && theme in Colors ? theme : 'light';
        const palette = Colors[safeTheme] as AppColors;
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const activeFont = resolveTabFont(baseLang);

        return StyleSheet.create({
            outerWrapper: {
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(10),
                paddingBottom: verticalScale(6),
            },

            container: {
                flexDirection: 'row',
                alignItems: 'stretch',
                backgroundColor: palette.cardBg,
                borderRadius: moderateScale(10),
                borderWidth: 1,
                borderColor: palette.cardBorder,
                padding: scale(3),
                overflow: 'visible',
            },

            tabButton: {
                flex: 1,
                minHeight: verticalScale(28),
                paddingVertical: verticalScale(6),
                paddingHorizontal: scale(8),
                borderRadius: moderateScale(8),
                backgroundColor: palette.transparent,
                alignItems: 'center',
                justifyContent: 'center',
            },

            tabButtonActive: {
                backgroundColor: palette.gray100,
                shadowColor: palette.purpleDarkest,
                shadowOffset: {
                    width: 0,
                    height: verticalScale(1.5),
                },
                shadowOpacity: 0.14,
                shadowRadius: moderateScale(2.5),
                elevation: 2,
            },

            divider: {
                width: StyleSheet.hairlineWidth,
                marginVertical: verticalScale(6),
                backgroundColor: palette.cardBorder,
            },

            tabText: {
                fontFamily: activeFont,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 18 : 16),
                color: palette.textSecondary,
                textAlign: 'center',
            },

            tabTextActive: {
                color: palette.textPrimary,
            },
        });
    }, [theme, language]);
};

export default useModeTabBarStyles;