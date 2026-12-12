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

const useSankalpCardStyles = (
    isRTL: boolean,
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

        const mediumFont = (() => {
            switch (baseLang) {
                case 'hi':
                case 'mr':
                    return FontFamily.NotoSansDevanagariMedium;
                case 'ta':
                    return FontFamily.NotoSansTamilMedium;
                case 'gu':
                    return FontFamily.NotoSansGujaratiMedium;
                case 'bn':
                    return FontFamily.NotoSansBengaliMedium;
                case 'en':
                default:
                    return FontFamily.InterMedium;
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

        const boldFont = (() => {
            switch (baseLang) {
                case 'hi':
                case 'mr':
                    return FontFamily.NotoSansDevanagariBold;
                case 'ta':
                    return FontFamily.NotoSansTamilBold;
                case 'gu':
                    return FontFamily.NotoSansGujaratiBold;
                case 'bn':
                    return FontFamily.NotoSansBengaliBold;
                case 'en':
                default:
                    return FontFamily.InterBold;
            }
        })();

        return StyleSheet.create({
            card: {
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: palette.gray100,
                borderWidth: 1.5,
                borderColor: palette.secondary,
                borderRadius: moderateScale(16),
                paddingVertical: verticalScale(16),
                paddingHorizontal: scale(18),
                shadowColor: palette.charcoalDark,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 3,
                marginTop: moderateScale(10),
            },

            leftContent: {
                flex: 1,
                paddingRight: isRTL ? 0 : scale(12),
                paddingLeft: isRTL ? scale(12) : 0,
                justifyContent: 'center',
            },

            label: {
                fontFamily: mediumFont,
                fontSize: moderateScale(isIndic ? 15 : 14),
                lineHeight: moderateScale(isIndic ? 21 : 19),
                color: palette.gray600,
                marginBottom: verticalScale(2),
            },

            targetCountText: {
                fontFamily: boldFont,
                fontSize: moderateScale(isIndic ? 22 : 21),
                lineHeight: moderateScale(isIndic ? 29 : 27),
                color: palette.charcoalDark,
                marginBottom: verticalScale(2),
            },

            mantraName: {
                fontFamily: regularFont,
                fontSize: moderateScale(isIndic ? 15.5 : 14.5),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.gray600,
            },

            progressWrapper: {
                width: Math.round(moderateScale(78)),
                height: Math.round(moderateScale(78)),
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible',
            },

            innerOmCircle: {
                position: 'absolute',
                width: moderateScale(54),
                height: moderateScale(54),
                borderRadius: moderateScale(27),
                backgroundColor: palette.accent,
                borderWidth: 1,
                borderColor: palette.secondary,
                alignItems: 'center',
                justifyContent: 'center',
            },
            omSymbol: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(12.5),
                lineHeight: moderateScale(16),
                color: palette.headerBadgeIcon,
                textAlign: 'center',
                includeFontPadding: false,
            },
        });
    }, [isRTL, theme, language]);
};

export default useSankalpCardStyles;