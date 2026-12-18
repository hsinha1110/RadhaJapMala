
import { StyleSheet } from 'react-native';

import { Colors } from '@/styles/colors';
import type { AppColors, ThemeType } from '@/styles/colors';

import FontFamily from '@/styles/fontFamily';

import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

const INDIC_LANGS = new Set([
    'hi',
    'mr',
    'gu',
    'bn',
    'ta',
]);

type BhaktiFontConfig = {
    regular: string;
    bold: string;
    numBold: string;
    isIndic: boolean;
};

type BhaktiPalette = AppColors &
    Record<string, string | undefined>;

const pickFont = (language: string): BhaktiFontConfig => {
    const base = (language || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase();

    const fallbackBold =
        FontFamily.InterBold ||
        FontFamily.InterRegular ||
        'System';

    const fallbackRegular =
        FontFamily.InterRegular || 'System';

    switch (base) {
        case 'hi':
        case 'mr':
            return {
                regular:
                    FontFamily.NotoSansDevanagariRegular ||
                    fallbackRegular,
                bold:
                    FontFamily.NotoSansDevanagariBold ||
                    FontFamily.NotoSansDevanagariRegular ||
                    fallbackBold,
                numBold: fallbackBold,
                isIndic: true,
            };

        case 'bn':
            return {
                regular:
                    FontFamily.NotoSansBengaliRegular ||
                    fallbackRegular,
                bold:
                    FontFamily.NotoSansBengaliBold ||
                    FontFamily.NotoSansBengaliRegular ||
                    fallbackBold,
                numBold: fallbackBold,
                isIndic: true,
            };

        case 'gu':
            return {
                regular:
                    FontFamily.NotoSansGujaratiRegular ||
                    fallbackRegular,
                bold:
                    FontFamily.NotoSansGujaratiBold ||
                    FontFamily.NotoSansGujaratiRegular ||
                    fallbackBold,
                numBold: fallbackBold,
                isIndic: true,
            };

        case 'ta':
            return {
                regular:
                    FontFamily.NotoSansTamilRegular ||
                    fallbackRegular,
                bold:
                    FontFamily.NotoSansTamilBold ||
                    FontFamily.NotoSansTamilRegular ||
                    fallbackBold,
                numBold: fallbackBold,
                isIndic: true,
            };

        default:
            return {
                regular: fallbackRegular,
                bold: fallbackBold,
                numBold: fallbackBold,
                isIndic: INDIC_LANGS.has(base),
            };
    }
};

const createBhaktiYatraStyles = (
    theme: ThemeType,
    language: string,
) => {
    const palette = (
        Colors[theme] ?? Colors.light
    ) as BhaktiPalette;

    const fonts = pickFont(language);

    const isDark =
        theme === 'dark' || theme === 'purple';

    const surfaceColor =
        palette.cardBg ??
        palette.surface ??
        palette.background ??
        palette.white;

    const borderColor =
        palette.cardBorder ??
        palette.inputBorder ??
        palette.gray200 ??
        palette.secondary;

    const softBorder =
        palette.purpleTint ??
        palette.inputBorder ??
        palette.gray200 ??
        borderColor;

    const accentColor = isDark
        ? palette.purpleGlow ?? palette.primary
        : palette.purpleVelvet ?? palette.primary;

    const softAccentBg = isDark
        ? palette.darkPurpleElevated ?? palette.surface
        : palette.purpleWash ?? palette.surface;

    const badgeBg = isDark
        ? palette.darkPurpleTint ?? softAccentBg
        : palette.accent ?? softAccentBg;

    const badgeTextColor = isDark
        ? palette.purpleTint ?? palette.text
        : palette.purpleVelvet ?? palette.primary;

    const flameBg = isDark
        ? palette.darkPurpleElevated ?? softAccentBg
        : palette.sankalpTrack ?? softAccentBg;

    const textPrimaryColor =
        palette.textPrimary ?? palette.text;

    const textSecondaryColor =
        palette.textSecondary ?? palette.text;

    const whiteColor =
        palette.white ?? palette.surface ?? '#FFFFFF';

    const successColor =
        palette.success ?? accentColor;

    return StyleSheet.create({
        screen: {
            flex: 1,
            backgroundColor: palette.white,
        },

        scroll: {
            flex: 1,
            backgroundColor: palette.white,
        },

        scrollContent: {
            paddingHorizontal: scale(16),
            paddingTop: verticalScale(12),
            paddingBottom: verticalScale(28),
            gap: verticalScale(14),
        },

        heroCard: {
            backgroundColor: surfaceColor,
            borderRadius: moderateScale(20),
            padding: moderateScale(20),
            alignItems: 'center',
            borderWidth: 1,
            borderColor,
        },

        flameCircle: {
            width: moderateScale(68),
            height: moderateScale(68),
            borderRadius: moderateScale(34),
            backgroundColor: flameBg,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: verticalScale(10),
        },

        heroLabel: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(13),
            lineHeight: moderateScale(
                fonts.isIndic ? 20 : 18,
            ),
            color: textSecondaryColor,
            includeFontPadding: false,
            textAlign: 'center',
        },

        heroValue: {
            fontFamily: fonts.numBold,
            fontSize: moderateScale(30),
            lineHeight: moderateScale(
                fonts.isIndic ? 40 : 36,
            ),
            fontWeight: '700',
            color: textPrimaryColor,
            marginTop: verticalScale(4),
            includeFontPadding: false,
            textAlign: 'center',
        },

        statsRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            marginTop: verticalScale(16),
            paddingTop: verticalScale(14),
            borderTopWidth: 1,
            borderTopColor: borderColor,
        },

        statBox: {
            flex: 1,
            alignItems: 'center',
        },

        statDivider: {
            width: 1,
            height: verticalScale(32),
            backgroundColor: borderColor,
        },

        statLabel: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(12),
            lineHeight: moderateScale(
                fonts.isIndic ? 18 : 16,
            ),
            color: textSecondaryColor,
            includeFontPadding: false,
        },

        statValue: {
            fontFamily: fonts.numBold,
            fontSize: moderateScale(16),
            lineHeight: moderateScale(
                fonts.isIndic ? 22 : 20,
            ),
            fontWeight: '700',
            color: textPrimaryColor,
            marginTop: verticalScale(2),
            includeFontPadding: false,
        },

        sectionCard: {
            backgroundColor: surfaceColor,
            borderRadius: moderateScale(18),
            padding: moderateScale(16),
            borderWidth: 1,
            borderColor,
            gap: verticalScale(12),
        },

        sectionTitle: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(16),
            lineHeight: moderateScale(
                fonts.isIndic ? 24 : 21,
            ),
            fontWeight: '700',
            color: textPrimaryColor,
            includeFontPadding: false,
        },

        weekRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        dayCol: {
            alignItems: 'center',
            gap: verticalScale(6),
            flex: 1,
        },

        dayCircle: {
            width: moderateScale(34),
            height: moderateScale(34),
            borderRadius: moderateScale(17),
            backgroundColor: softAccentBg,
            alignItems: 'center',
            justifyContent: 'center',
        },

        dayCircleActive: {
            backgroundColor: accentColor,
        },

        dayCircleText: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(13),
            lineHeight: moderateScale(17),
            fontWeight: '700',
            color: textSecondaryColor,
            includeFontPadding: false,
        },

        dayCircleTextActive: {
            color: whiteColor,
        },

        dayLabel: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(11),
            lineHeight: moderateScale(
                fonts.isIndic ? 16 : 14,
            ),
            color: textSecondaryColor,
            includeFontPadding: false,
        },

        repairCard: {
            backgroundColor: surfaceColor,
            borderRadius: moderateScale(18),
            padding: moderateScale(14),
            borderWidth: 1,
            borderColor,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: scale(10),
        },

        repairTextWrap: {
            flex: 1,
            gap: verticalScale(3),
        },

        repairTitle: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(14),
            lineHeight: moderateScale(
                fonts.isIndic ? 21 : 18,
            ),
            fontWeight: '700',
            color: textPrimaryColor,
            includeFontPadding: false,
        },

        repairSubtitle: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(12),
            lineHeight: moderateScale(
                fonts.isIndic ? 18 : 16,
            ),
            color: textSecondaryColor,
            includeFontPadding: false,
        },

        repairBtn: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: accentColor,
            paddingHorizontal: moderateScale(12),
            paddingVertical: verticalScale(8),
            borderRadius: moderateScale(12),
            gap: scale(5),
        },

        actionDisabled: {
            opacity: 0.55,
        },

        repairBtnText: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(12),
            lineHeight: moderateScale(
                fonts.isIndic ? 18 : 15,
            ),
            fontWeight: '700',
            color: whiteColor,
            includeFontPadding: false,
        },

        statusBanner: {
            backgroundColor: softAccentBg,
            borderRadius: moderateScale(12),
            paddingHorizontal: moderateScale(12),
            paddingVertical: verticalScale(9),
            borderWidth: 1,
            borderColor: successColor,
        },

        statusBannerText: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(12.5),
            lineHeight: moderateScale(
                fonts.isIndic ? 19 : 17,
            ),
            color: successColor,
            textAlign: 'center',
            includeFontPadding: false,
        },

        milestoneRow: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: moderateScale(12),
            borderRadius: moderateScale(14),
            backgroundColor: surfaceColor,
            borderWidth: 1,
            borderColor,
            gap: scale(8),
        },

        milestoneRowUnlocked: {
            backgroundColor: softAccentBg,
            borderWidth: 1.5,
            borderColor,
        },

        milestoneIconWrap: {
            width: moderateScale(34),
            height: moderateScale(34),
            borderRadius: moderateScale(17),
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: softAccentBg,
            borderWidth: 1,
            borderColor: softBorder,
        },

        milestoneIconWrapUnlocked: {
            backgroundColor: accentColor,
            borderWidth: 1.5,
            borderColor,
        },

        milestoneInfo: {
            flex: 1,
            minWidth: 0,
            gap: verticalScale(2),
        },

        milestoneTitle: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(14),
            lineHeight: moderateScale(
                fonts.isIndic ? 21 : 18,
            ),
            fontWeight: '700',
            color: textPrimaryColor,
            includeFontPadding: false,
        },

        milestoneSub: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(12),
            lineHeight: moderateScale(
                fonts.isIndic ? 18 : 16,
            ),
            color: textSecondaryColor,
            includeFontPadding: false,
        },

        milestoneBadge: {
            backgroundColor: badgeBg,
            borderWidth: 1,
            borderColor: softBorder,
            paddingHorizontal: moderateScale(10),
            paddingVertical: verticalScale(4),
            borderRadius: moderateScale(999),
        },

        milestoneBadgeNoShrink: {
            flexShrink: 0,
        },

        milestoneBtnNoShrink: {
            flexShrink: 0,
        },

        milestoneBadgeText: {
            fontFamily: fonts.numBold,
            fontSize: moderateScale(11.5),
            lineHeight: moderateScale(
                fonts.isIndic ? 17 : 15,
            ),
            fontWeight: '700',
            color: badgeTextColor,
            includeFontPadding: false,
        },
    });
};

export default createBhaktiYatraStyles;
