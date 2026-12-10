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

const useSadhanaSummaryCardStyles = (
    theme: ThemeType,
    language: string,
) => {
    return useMemo(() => {
        const palette = (Colors[theme] ?? Colors.light) as AppColors;
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);

        const regularFont = (() => {
            switch (baseLang) {
                case 'hi':
                case 'mr':
                    return FontFamily.NotoSansDevanagariRegular;
                case 'ta':
                    return FontFamily.NotoSansTamilRegular;
                case 'gu':
                    return FontFamily.NotoSansGujaratiRegular;
                case 'bn':
                    return FontFamily.NotoSansBengaliRegular;
                case 'en':
                default:
                    return FontFamily.InterRegular;
            }
        })();

        const semiBoldFont = (() => {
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
        })();

        return StyleSheet.create({
            card: {
                marginTop: verticalScale(14),
                backgroundColor: palette.cardBg,
                borderWidth: 1.2,
                borderColor: palette.secondary,
                borderRadius: moderateScale(16),
                paddingVertical: verticalScale(14),
                paddingHorizontal: scale(12),
                shadowColor: palette.black,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 5,
                elevation: 2,
            },

            title: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 14 : 13),
                lineHeight: moderateScale(isIndic ? 20 : 18),
                color: palette.textPrimary,
                marginBottom: verticalScale(10),
            },

            row: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
            },

            item: {
                flex: 1,
                alignItems: 'center',
                paddingHorizontal: scale(6),
            },

            value: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(17),
                lineHeight: moderateScale(22),
                color: palette.headerBadgeIcon,
            },

            label: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 10 : 10),
                lineHeight: moderateScale(isIndic ? 17 : 16),
                color: palette.textSecondary,
                marginTop: verticalScale(2),
                textAlign: 'center',
            },

            divider: {
                width: 1,
                height: verticalScale(28),
                marginHorizontal: scale(4),
                backgroundColor: palette.secondary,
            },
        });
    }, [theme, language]);
};

export default useSadhanaSummaryCardStyles;