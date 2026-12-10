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

const resolveFontPair = (baseLang: string) => {
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return {
                regular: FontFamily.NotoSansDevanagariRegular,
                medium: FontFamily.NotoSansDevanagariMedium,
                semiBold: FontFamily.NotoSansDevanagariSemiBold,
            };
        case 'ta':
            return {
                regular: FontFamily.NotoSansTamilRegular,
                medium: FontFamily.NotoSansTamilMedium,
                semiBold: FontFamily.NotoSansTamilSemiBold,
            };
        case 'gu':
            return {
                regular: FontFamily.NotoSansGujaratiRegular,
                medium: FontFamily.NotoSansGujaratiMedium,
                semiBold: FontFamily.NotoSansGujaratiSemiBold,
            };
        case 'bn':
            return {
                regular: FontFamily.NotoSansBengaliRegular,
                medium: FontFamily.NotoSansBengaliMedium,
                semiBold: FontFamily.NotoSansBengaliSemiBold,
            };
        case 'en':
        default:
            return {
                regular: FontFamily.InterRegular,
                medium: FontFamily.InterMedium,
                semiBold: FontFamily.InterSemiBold,
            };
    }
};

const useSettingsStyles = (theme: ThemeType, language: string) => {
    return useMemo(() => {
        const palette = (Colors[theme] ?? Colors.light) as AppColors;
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const fonts = resolveFontPair(baseLang);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.background,
            },

            scrollView: {
                flex: 1,
                backgroundColor: palette.background,
            },

            scrollContent: {
                flexGrow: 1,
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(8),
                paddingBottom: verticalScale(24),
            },

            listCard: {
                backgroundColor: palette.cardBg,
                borderWidth: 1.2,
                borderColor: palette.secondary,
                borderRadius: moderateScale(16),
                overflow: 'hidden',
                shadowColor: palette.black,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 5,
                elevation: 2,
            },

            row: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: verticalScale(13),
                paddingHorizontal: scale(14),
            },

            rowLeft: {
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: scale(12),
            },

            iconBox: {
                width: moderateScale(28),
                height: moderateScale(28),
                alignItems: 'center',
                justifyContent: 'center',
            },

            iconTint: {
                color: palette.headerBadgeIcon,
            },

            chevronTint: {
                color: palette.textSecondary,
            },

            rowTitle: {
                flex: 1,
                fontFamily: fonts.medium,
                fontSize: moderateScale(isIndic ? 14.5 : 14),
                lineHeight: moderateScale(isIndic ? 20 : 19),
                color: palette.textPrimary,
            },

            rowRight: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: scale(6),
                marginLeft: scale(8),
            },

            rowValue: {
                fontFamily: fonts.regular,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 18 : 17),
                color: palette.textSecondary,
            },

            divider: {
                height: 1,
                backgroundColor: palette.secondary,
                opacity: 0.35,
                marginHorizontal: scale(14),
            },
        });
    }, [theme, language]);
};

export default useSettingsStyles;