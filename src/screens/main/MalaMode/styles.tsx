import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];
const ACTIVE_BADGE_SIZE = moderateScale(36);

const resolveSemiBoldFont = (baseLang: string) => {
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

const resolveRegularFont = (baseLang: string) => {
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

export const useMalaModeStyles = (palette: AppColors, language: string) => {
    return useMemo(() => {
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const semiBoldFont = resolveSemiBoldFont(baseLang);
        const regularFont = resolveRegularFont(baseLang);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },
            scrollView: {
                flex: 1,
                backgroundColor: palette.white,
            },
            scrollContent: {
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(16),
                paddingBottom: verticalScale(96),
                alignItems: 'center',
            },
            ringSection: {
                alignItems: 'center',
                justifyContent: 'center',
            },
            ringButton: {
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'visible',
            },
            svgOverflow: {
                overflow: 'visible',
            },
            centerOverlay: {
                position: 'absolute',
                alignItems: 'center',
                justifyContent: 'center',
            },
            countText: {
                fontFamily: FontFamily.InterBold,
                fontSize: moderateScale(40),
                lineHeight: moderateScale(46),
                color: palette.charcoalDark,
                includeFontPadding: false,
            },
            targetText: {
                fontFamily: FontFamily.InterMedium,
                fontSize: moderateScale(15),
                lineHeight: moderateScale(20),
                color: palette.gray600,
                marginTop: verticalScale(2),
            },
            hintText: {
                fontFamily: regularFont,
                fontSize: moderateScale(isIndic ? 11.5 : 11),
                lineHeight: moderateScale(isIndic ? 16 : 15),
                color: palette.gray600,
                marginTop: verticalScale(4),
                opacity: 0.85,
            },
            floatingNaam: {
                position: 'absolute',
                top: -moderateScale(26),
                fontFamily: FontFamily.NotoSansDevanagariBold,
                fontSize: moderateScale(16),
                color: palette.buttonPrimary,
            },
            belowLabel: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 18 : 17),
                lineHeight: moderateScale(isIndic ? 25 : 23),
                color: palette.secondary,
                marginTop: verticalScale(10),
                textAlign: 'center',
            },
            statsRow: {
                width: '100%',
                flexDirection: 'row',
                gap: scale(10),
                marginTop: verticalScale(14),
            },
            statCard: {
                flex: 1,
                backgroundColor: palette.gray100,
                borderRadius: moderateScale(14),
                borderWidth: 1,
                borderColor: palette.cardBorder,
                paddingVertical: verticalScale(12),
                paddingHorizontal: moderateScale(8),
                alignItems: 'center',
                justifyContent: 'center',
            },
            statValue: {
                fontFamily: FontFamily.InterBold,
                fontSize: moderateScale(22),
                lineHeight: moderateScale(28),
                color: palette.charcoalDark,
                textAlign: 'center',
                alignSelf: 'stretch',
                includeFontPadding: false,
            },
            statLabel: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 18 : 17),
                color: palette.gray600,
                marginTop: verticalScale(2),
                textAlign: 'center',
                alignSelf: 'stretch',
            },
            togglesRow: {
                width: '100%',
                flexDirection: 'row',
                alignItems: 'stretch',
                justifyContent: 'space-between',
                gap: scale(10),
                marginTop: verticalScale(14),
            },
            toggleCard: {
                flex: 1,
                flexBasis: 0,
                minWidth: 0,
                minHeight: verticalScale(76),
                backgroundColor: palette.gray100,
                borderWidth: 1.1,
                borderColor: palette.cardBorder,
                borderRadius: moderateScale(14),
                paddingVertical: verticalScale(12),
                paddingHorizontal: scale(6),
                alignItems: 'center',
                justifyContent: 'center',
                gap: verticalScale(8),
            },
            toggleCardActive: {
                backgroundColor: palette.white,
                borderWidth: 1.5,
                borderColor: palette.primary,
            },
            toggleIconBadge: {
                width: ACTIVE_BADGE_SIZE,
                height: ACTIVE_BADGE_SIZE,
                borderRadius: ACTIVE_BADGE_SIZE / 2,
                backgroundColor: palette.transparent,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            },
            toggleIconBadgeActive: {
                backgroundColor: palette.warning,
                borderRadius: ACTIVE_BADGE_SIZE / 2,
                overflow: 'hidden',
            },
            toggleIconText: {
                fontFamily: FontFamily.InterBold,
                fontSize: moderateScale(16),
                lineHeight: moderateScale(20),
                color: palette.charcoalDark,
            },
            toggleIconTextActive: {
                color: palette.primary,
            },
            toggleText: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 18 : 17),
                color: palette.charcoalDark,
                textAlign: 'center',
            },
            resetButton: {
                width: '100%',
                marginTop: verticalScale(16),
            },

            resetButtonText: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 15 : 14),
                lineHeight: moderateScale(isIndic ? 21 : 18),
                color: palette.white,
            },
        });
    }, [palette, language]);
};

export default useMalaModeStyles;