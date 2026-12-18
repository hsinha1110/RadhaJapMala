
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { AppColors } from '@/styles/colors';

import FontFamily from '@/styles/fontFamily';

import {
    scale,
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

const INDIC_LANGUAGES = new Set([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

interface FontPair {
    regular: string;
    semiBold: string;
}

const FONT_MAP: Record<string, FontPair> = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    mr: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    ta: {
        regular: FontFamily.NotoSansTamilRegular,
        semiBold: FontFamily.NotoSansTamilSemiBold,
    },
    gu: {
        regular: FontFamily.NotoSansGujaratiRegular,
        semiBold: FontFamily.NotoSansGujaratiSemiBold,
    },
    bn: {
        regular: FontFamily.NotoSansBengaliRegular,
        semiBold: FontFamily.NotoSansBengaliSemiBold,
    },
    en: {
        regular: FontFamily.InterRegular,
        semiBold: FontFamily.InterSemiBold,
    },
};

const getBaseLang = (language?: string): string => {
    const normalized = (language || 'hi')
        .trim()
        .toLowerCase()
        .replace(/_/g, '-');

    return normalized.split('-')[0] || 'hi';
};

const getFonts = (language: string): FontPair =>
    FONT_MAP[language] ?? FONT_MAP.en;

// Precomputed tab dimensions.
const TAB_BASE_HEIGHT = verticalScale(50);
const TAB_PAD_BOTTOM_MIN = verticalScale(3);
const TAB_PAD_TOP = verticalScale(15);
const TAB_BOX_PAD_H = scale(8);
const TAB_BOX_PAD_V = verticalScale(2);
const TAB_BOX_RADIUS = moderateScale(12);
const TAB_BOX_MIN_W = scale(58);
const TAB_ACTIVE_MIN_H = verticalScale(40);
const TAB_ACTIVE_MIN_W = scale(62);
const TAB_ACTIVE_PAD_H = scale(10);
const TAB_ACTIVE_PAD_V = verticalScale(3);
const TAB_LABEL_MT = verticalScale(5);
const TAB_LABEL_SIZE_INDIC = moderateScale(10);
const TAB_LABEL_SIZE_EN = moderateScale(9.5);
const TAB_LABEL_LH_INDIC = moderateScale(12.5);
const TAB_LABEL_LH_EN = moderateScale(12);

// Precomputed drawer dimensions.
const LOGO_SIZE = scale(66);
const LOGO_RADIUS = scale(33);
const LOGO_IMG_SIZE = scale(50);
const HEADER_PAD_H = scale(14);
const HEADER_PAD_V = verticalScale(12);
const HEADER_DIVIDER_H = verticalScale(56);
const HEADER_DIVIDER_MX = scale(12);
const DRAWER_WIDTH = scale(295);

type BottomTabPalette = AppColors & {
    purple?: string;
};

export const useBottomTabStyles = (
    palette: AppColors,
    language: string = 'hi',
    bottomInset: number = 0,
) => {
    const baseLang = getBaseLang(language);

    return useMemo(() => {
        const isIndic = INDIC_LANGUAGES.has(baseLang);
        const fonts = getFonts(baseLang);

        return StyleSheet.create({
            gradientContainer: {
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
            },

            topGoldBorder: {
                height: 1.5,
                width: '100%',
                backgroundColor: palette.secondary,
            },

            gradientFill: {
                flex: 1,
            },

            tabBar: {
                height: TAB_BASE_HEIGHT + bottomInset,
                paddingBottom: Math.max(
                    bottomInset,
                    TAB_PAD_BOTTOM_MIN,
                ),
                paddingTop: TAB_PAD_TOP,
                backgroundColor: palette.transparent,
                borderTopWidth: 0,
                elevation: 0,
            },

            tabItemBox: {
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: TAB_BOX_PAD_H,
                paddingVertical: TAB_BOX_PAD_V,
                borderRadius: TAB_BOX_RADIUS,
                minWidth: TAB_BOX_MIN_W,
            },

            tabItemBoxActive: {
                minHeight: TAB_ACTIVE_MIN_H,
                minWidth: TAB_ACTIVE_MIN_W,
                paddingHorizontal: TAB_ACTIVE_PAD_H,
                paddingVertical: TAB_ACTIVE_PAD_V,
                backgroundColor: palette.headerGradEnd,
                borderWidth: 1,
                borderColor: palette.secondary,
            },

            tabLabel: {
                marginTop: TAB_LABEL_MT,
                fontFamily: fonts.regular,
                fontSize: isIndic
                    ? TAB_LABEL_SIZE_INDIC
                    : TAB_LABEL_SIZE_EN,
                lineHeight: isIndic
                    ? TAB_LABEL_LH_INDIC
                    : TAB_LABEL_LH_EN,
                color: palette.headerSubtitleText,
                textAlign: 'center',
                includeFontPadding: false,
            },

            tabLabelActive: {
                fontFamily: fonts.semiBold,
                color: palette.goldWaveStart,
            },
        });
    }, [palette, baseLang, bottomInset]);
};

const useDrawerStyles = (
    palette: AppColors,
    topInset: number = 0,
    curveHeight: number = 22,
    language: string = 'hi',
) => {
    const baseLang = getBaseLang(language);

    return useMemo(() => {
        const isDarkSurface =
            palette.background === palette.black ||
            palette.background === palette.darkPurpleBg;

        const paletteExtras = palette as BottomTabPalette;

        const accentColor = palette.purple ?? palette.primary;
        const activeColor = isDarkSurface
            ? palette.secondary
            : accentColor;

        const fonts = getFonts(baseLang);

        return StyleSheet.create({
            safeArea: {
                flex: 1,
                backgroundColor: palette.background,
            },

            headerWrapper: {
                position: 'relative',
                backgroundColor: palette.transparent,
                paddingBottom: curveHeight + verticalScale(6),
            },

            headerBox: {
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: HEADER_PAD_H,
                paddingTop: topInset + HEADER_PAD_V,
                paddingBottom: HEADER_PAD_V,
            },

            logoRing: {
                width: LOGO_SIZE,
                height: LOGO_SIZE,
                borderRadius: LOGO_RADIUS,
                borderWidth: 2,
                borderColor: palette.secondary,
                backgroundColor: palette.white,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            },

            logoImage: {
                width: LOGO_IMG_SIZE,
                height: LOGO_IMG_SIZE,
            },

            headerDivider: {
                width: 1,
                height: HEADER_DIVIDER_H,
                backgroundColor: palette.whiteOpacity60,
                marginHorizontal: HEADER_DIVIDER_MX,
            },

            headerTextCol: {
                flex: 1,
            },

            headerTitle: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(21),
                fontWeight: '700',
                color: palette.headerTitleText,
            },

            headerSubtitle: {
                fontFamily: fonts.regular,
                marginTop: verticalScale(2),
                fontSize: moderateScale(12),
                fontWeight: '500',
                color: palette.headerSubtitleText,
            },

            mottoRow: {
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: verticalScale(7),
            },

            mottoLine: {
                flex: 1,
                height: 1,
                backgroundColor: palette.goldWaveStart,
            },

            mottoText: {
                fontFamily: fonts.semiBold,
                marginHorizontal: scale(6),
                fontSize: moderateScale(11.5),
                fontWeight: '600',
                color: palette.goldWaveStart,
            },

            scrollContent: {
                flexGrow: 1,
                paddingTop: verticalScale(10),
                paddingHorizontal: HEADER_PAD_H,
                paddingBottom: HEADER_PAD_V,
            },

            sectionHeaderRow: {
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: HEADER_PAD_V,
                paddingHorizontal: scale(4),
            },

            sectionTitle: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(15.5),
                fontWeight: '700',
                color: activeColor,
                marginRight: scale(10),
            },

            sectionLine: {
                flex: 1,
                height: 1,
                backgroundColor: isDarkSurface
                    ? palette.gray200
                    : palette.lightPurpleTint,
            },

            navItem: {
                minHeight: verticalScale(50),
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: HEADER_PAD_H,
                paddingVertical: verticalScale(10),
                borderRadius: moderateScale(12),
                backgroundColor: palette.transparent,
                overflow: 'hidden',
            },

            navItemActive: {
                backgroundColor: isDarkSurface
                    ? palette.accent
                    : palette.lightPurpleTint,
            },

            navIcon: {
                width: scale(26),
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: HEADER_PAD_H,
            },

            navLabel: {
                flex: 1,
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(16),
                fontWeight: '600',
                color: isDarkSurface
                    ? palette.text
                    : palette.charcoalDark,
            },

            navLabelActive: {
                fontWeight: '700',
                color: activeColor,
            },

            activeRightBar: {
                position: 'absolute',
                right: 0,
                top: verticalScale(7),
                bottom: verticalScale(7),
                width: scale(4.5),
                borderRadius: scale(4),
                backgroundColor: activeColor,
            },

            itemDivider: {
                height: 1,
                backgroundColor: isDarkSurface
                    ? palette.gray200
                    : palette.lightPurpleBg,
                marginHorizontal: scale(6),
                marginVertical: verticalScale(4),
            },

            footerBox: {
                paddingHorizontal: scale(20),
                paddingTop: scale(6),
                paddingBottom: verticalScale(18),
                alignItems: 'center',
                backgroundColor: palette.white,
            },

            footerTopRule: {
                width: '82%',
                height: 1,
                backgroundColor: isDarkSurface
                    ? palette.gray200
                    : palette.lightPurpleTint,
                marginBottom: HEADER_PAD_V,
            },

            footerBlessing: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(16),
                fontWeight: '700',
                color: activeColor,
            },

            footerVersion: {
                fontFamily: fonts.regular,
                marginTop: verticalScale(4),
                fontSize: moderateScale(12),
                fontWeight: '500',
                color: palette.textSecondary,
            },

            sceneStyle: {
                backgroundColor: palette.background,
            },

            drawerStyle: {
                width: DRAWER_WIDTH,
                backgroundColor: palette.background,
            },

            headerGoldTrim: {
                height: verticalScale(3),
                backgroundColor: palette.secondary,
            },
        });
    }, [
        palette,
        topInset,
        curveHeight,
        baseLang,
    ]);
};

export default useDrawerStyles;
