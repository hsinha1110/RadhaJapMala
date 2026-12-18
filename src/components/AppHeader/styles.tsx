import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

const INDIC_LANGUAGES = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);

const useAppHeaderStyles = (
    isRTL: boolean,
    theme: ThemeType,
    language: string,
    topInset: number = 0,
    curveHeight: number = verticalScale(18),
) => {
    return useMemo(() => {
        const palette = (Colors[theme] ?? Colors.light) as AppColors;
        const baseLang = (language || 'hi').split(/[-_]/)[0].toLowerCase();
        const isIndic = INDIC_LANGUAGES.has(baseLang);

        const getFont = () => {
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
        };

        const activeFont = getFont();
        const badgeSize = moderateScale(40);
        const streakPillBg =
            (palette as Record<string, string>).whiteOpacity60 ??
            palette.transparent;

        return StyleSheet.create({
            outerWrapper: {
                width: '100%',
                backgroundColor: palette.white,
                paddingBottom: curveHeight + verticalScale(6),
            },

            container: {
                paddingTop: topInset + verticalScale(6),
                paddingBottom: verticalScale(8),
                paddingHorizontal: scale(8),
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
            },

            leftGroup: {
                flex: 1,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: scale(8),
            },

            badgeCircle: {
                width: badgeSize,
                height: badgeSize,
                borderRadius: badgeSize / 2,
                backgroundColor: palette.headerBadgeBg,
                borderWidth: 2,
                borderColor: palette.headerBadgeBorder,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            },

            badgeImage: {
                width: '100%',
                height: '100%',
            },

            titleBlock: {
                flex: 1,
                justifyContent: 'center',
            },

            centeredTitleBlock: {
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: moderateScale(8),
            },

            title: {
                fontFamily: activeFont,
                fontSize: moderateScale(isIndic ? 19 : 18),
                lineHeight: moderateScale(isIndic ? 25 : 23),
                fontWeight: '700',
                color: palette.headerTitleText,
                includeFontPadding: false,
            },

            centeredTitleText: {
                textAlign: 'center',
            },

            subtitle: {
                fontFamily: FontFamily.InterMedium,
                fontSize: moderateScale(11.5),
                lineHeight: moderateScale(15),
                color: palette.headerSubtitleText,
                includeFontPadding: false,
            },

            iconButton: {
                width: moderateScale(40),
                height: moderateScale(40),
                borderRadius: moderateScale(20),
                alignItems: 'center',
                justifyContent: 'center',
            },

            rightActionsGroup: {
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                flexShrink: 0,
                gap: moderateScale(6),
            },

            streakPill: {
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: palette.transparent,
                borderWidth: 1,
                borderColor: palette.headerGoldTrim,
                borderRadius: moderateScale(16),
                paddingHorizontal: moderateScale(8),
                paddingVertical: verticalScale(4),
                gap: moderateScale(3),
            },

            streakCountText: {
                fontFamily: activeFont,
                fontSize: moderateScale(12),
                lineHeight: moderateScale(isIndic ? 17 : 15),
                fontWeight: '700',
                color: palette.headerGoldTrim,
                includeFontPadding: false,
            },

            actionSpacer: {
                width: moderateScale(40),
            },
        });
    }, [isRTL, theme, language, topInset, curveHeight]);
};

export default useAppHeaderStyles;