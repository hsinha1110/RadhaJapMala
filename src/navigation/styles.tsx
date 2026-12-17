import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    scale,
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

const getRegularFont = (baseLang: string): string => {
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
};

const getSemiBoldFont = (baseLang: string): string => {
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

export const useBottomTabStyles = (
    palette: AppColors,
    language: string = 'hi',
    bottomInset: number = 0,
) => {
    return useMemo(() => {
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const regularFont = getRegularFont(baseLang);
        const semiBoldFont = getSemiBoldFont(baseLang);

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
                height: verticalScale(50) + bottomInset,
                paddingBottom: Math.max(bottomInset, verticalScale(3)),
                paddingTop: verticalScale(15),
                backgroundColor: palette.transparent,
                borderTopWidth: 0,
                elevation: 0,
            },
            tabItemBox: {
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: scale(8),
                paddingVertical: verticalScale(2),
                borderRadius: moderateScale(12),
                minWidth: scale(58),
            },

            tabItemBoxActive: {
                minHeight: verticalScale(40),
                minWidth: scale(62),
                paddingHorizontal: scale(10),
                paddingVertical: verticalScale(3),
                backgroundColor: palette.headerGradEnd,
                borderWidth: 1,
                borderColor: palette.secondary,
            },

            tabLabel: {
                marginTop: verticalScale(5),
                fontFamily: regularFont,
                fontSize: moderateScale(isIndic ? 10 : 9.5),
                lineHeight: moderateScale(isIndic ? 12.5 : 12),
                color: palette.headerSubtitleText,
                textAlign: 'center',
                includeFontPadding: false,
            },

            tabLabelActive: {
                fontFamily: semiBoldFont,
                color: palette.goldWaveStart,
            },


        });
    }, [palette, language, bottomInset]);
};

const useDrawerStyles = (
    palette: AppColors,
    topInset: number = 0,
    curveHeight: number = 22,
    bottomInset: number = 0,
    language: string = 'hi',
) => {
    return useMemo(() => {
        const isDarkSurface =
            palette.background === palette.black ||
            palette.background === palette.darkPurpleBg;

        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const regularFont = getRegularFont(baseLang);
        const semiBoldFont = getSemiBoldFont(baseLang);

        return StyleSheet.create({
            safeArea: {
                flex: 1,
                backgroundColor: palette.background,
            },

            // Curved LinearGradient Header
            headerWrapper: {
                position: 'relative',
                backgroundColor: palette.transparent,
                paddingBottom: curveHeight + verticalScale(6),
            },

            headerBox: {
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: scale(14),
                paddingTop: topInset + verticalScale(12),
                paddingBottom: verticalScale(12),
            },

            logoRing: {
                width: scale(66),
                height: scale(66),
                borderRadius: scale(33),
                borderWidth: 2,
                borderColor: palette.secondary,
                backgroundColor: palette.white,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            },

            logoImage: {
                width: scale(50),
                height: scale(50),
            },

            headerDivider: {
                width: 1,
                height: verticalScale(56),
                backgroundColor: palette.whiteOpacity60,
                marginHorizontal: scale(12),
            },

            headerTextCol: {
                flex: 1,
            },

            headerTitle: {
                fontSize: moderateScale(21),
                fontWeight: '700',
                color: palette.headerTitleText,
            },

            headerSubtitle: {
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
                marginHorizontal: scale(6),
                fontSize: moderateScale(11.5),
                fontWeight: '600',
                color: palette.goldWaveStart,
            },

            // Menu Scroll
            scrollContent: {
                flexGrow: 1,
                paddingTop: verticalScale(10),
                paddingHorizontal: scale(14),
                paddingBottom: verticalScale(12),
            },

            sectionHeaderRow: {
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: verticalScale(12),
                paddingHorizontal: scale(4),
            },

            sectionTitle: {
                fontSize: moderateScale(15.5),
                fontWeight: '700',
                color: isDarkSurface ? palette.secondary : palette.purple,
                marginRight: scale(10),
            },

            sectionLine: {
                flex: 1,
                height: 1,
                backgroundColor: isDarkSurface
                    ? palette.gray200
                    : palette.lightPurpleTint,
            },

            // Nav Items
            navItem: {
                minHeight: verticalScale(50),
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: scale(14),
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
                marginRight: scale(14),
            },

            navLabel: {
                flex: 1,
                fontSize: moderateScale(16),
                fontWeight: '600',
                color: isDarkSurface ? palette.text : palette.charcoalDark,
            },

            navLabelActive: {
                fontWeight: '700',
                color: isDarkSurface ? palette.secondary : palette.purple,
            },

            activeRightBar: {
                position: 'absolute',
                right: 0,
                top: verticalScale(7),
                bottom: verticalScale(7),
                width: scale(4.5),
                borderRadius: scale(4),
                backgroundColor: isDarkSurface
                    ? palette.secondary
                    : palette.purple,
            },

            itemDivider: {
                height: 1,
                backgroundColor: isDarkSurface
                    ? palette.gray200
                    : palette.lightPurpleBg,
                marginHorizontal: scale(6),
                marginVertical: verticalScale(4),
            },

            // Footer
            footerBox: {
                paddingHorizontal: scale(20),
                paddingTop: verticalScale(6),
                paddingBottom: verticalScale(18),
                alignItems: 'center',
                backgroundColor: palette.background,
            },

            footerTopRule: {
                width: '82%',
                height: 1,
                backgroundColor: isDarkSurface
                    ? palette.gray200
                    : palette.lightPurpleTint,
                marginBottom: verticalScale(12),
            },

            footerBlessing: {
                fontSize: moderateScale(16),
                fontWeight: '700',
                color: isDarkSurface ? palette.secondary : palette.purple,
            },

            footerVersion: {
                marginTop: verticalScale(4),
                fontSize: moderateScale(12),
                fontWeight: '500',
                color: palette.textSecondary,
            },

            // Drawer & Scene
            sceneStyle: {
                backgroundColor: palette.background,
            },

            drawerStyle: {
                width: scale(295),
                backgroundColor: palette.background,
            },
        });
    }, [palette, topInset, curveHeight, bottomInset, language]);
};

export default useDrawerStyles;