import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

const INDIC_LANGUAGES = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);
const ACTIVE_BADGE_SIZE = moderateScale(36);
const MAX_CACHE_ENTRIES = 24;

const resolveBoldFont = (baseLang: string): string => {
    const fallback =
        FontFamily.InterBold || FontFamily.InterSemiBold || 'System';
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariBold || fallback;
        case 'ta':
            return FontFamily.NotoSansTamilBold || fallback;
        case 'gu':
            return FontFamily.NotoSansGujaratiBold || fallback;
        case 'bn':
            return FontFamily.NotoSansBengaliBold || fallback;
        case 'en':
        default:
            return fallback;
    }
};

const resolveSemiBoldFont = (baseLang: string): string => {
    const fallback =
        FontFamily.InterSemiBold || FontFamily.InterRegular || 'System';
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariSemiBold || fallback;
        case 'ta':
            return FontFamily.NotoSansTamilSemiBold || fallback;
        case 'gu':
            return FontFamily.NotoSansGujaratiSemiBold || fallback;
        case 'bn':
            return FontFamily.NotoSansBengaliSemiBold || fallback;
        case 'en':
        default:
            return fallback;
    }
};

const resolveRegularFont = (baseLang: string): string => {
    const fallback = FontFamily.InterRegular || 'System';
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariRegular || fallback;
        case 'ta':
            return FontFamily.NotoSansTamilRegular || fallback;
        case 'gu':
            return FontFamily.NotoSansGujaratiRegular || fallback;
        case 'bn':
            return FontFamily.NotoSansBengaliRegular || fallback;
        case 'en':
        default:
            return fallback;
    }
};

type MalaModeStyles = ReturnType<typeof createStyles>;
const STYLE_CACHE = new Map<string, MalaModeStyles>();

const buildPaletteSignature = (palette: AppColors): string =>
    [
        palette.white,
        palette.primary,
        palette.secondary,
        palette.background,
        palette.cardBorder,
        palette.gray100,
        palette.gray600,
        palette.charcoalDark,
        palette.buttonPrimary,
        palette.warning,
        palette.blackOpacity60,
    ].join('|');

const createStyles = (palette: AppColors, baseLang: string) => {
    const isIndic = INDIC_LANGUAGES.has(baseLang);
    const boldFont = resolveBoldFont(baseLang);
    const semiBoldFont = resolveSemiBoldFont(baseLang);
    const regularFont = resolveRegularFont(baseLang);
    const boldNumFont =
        FontFamily.InterBold || FontFamily.InterRegular || semiBoldFont;
    const mediumNumFont =
        FontFamily.InterMedium || FontFamily.InterRegular || regularFont;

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
        ringWrapper: {
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            overflow: 'visible',
        },
        floatingBurstContainer: {
            position: 'absolute',
            top: verticalScale(24),
            left: 0,
            right: 0,
            minHeight: verticalScale(36),
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: scale(16),
            paddingVertical: verticalScale(6),
            overflow: 'visible',
            zIndex: 20,
        },
        floatingBurstText: {
            fontFamily: boldFont,
            fontSize: moderateScale(isIndic ? 19 : 18),
            lineHeight: moderateScale(isIndic ? 28 : 24),
            paddingHorizontal: scale(6),
            paddingVertical: verticalScale(2),
            textAlign: 'center',
            includeFontPadding: false,
            textShadowColor: palette.blackOpacity60,
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 3,
        },
        ringSection: {
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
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
            width: scale(152),
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
        },
        countText: {
            fontFamily: boldNumFont,
            fontSize: moderateScale(40),
            lineHeight: moderateScale(46),
            textAlign: 'center',
            color: palette.charcoalDark,
            includeFontPadding: false,
        },
        targetText: {
            fontFamily: mediumNumFont,
            fontSize: moderateScale(15),
            lineHeight: moderateScale(20),
            textAlign: 'center',
            color: palette.gray600,
            marginTop: verticalScale(2),
            includeFontPadding: false,
        },
        hintText: {
            fontFamily: regularFont,
            fontSize: moderateScale(isIndic ? 11.5 : 11),
            lineHeight: moderateScale(isIndic ? 16 : 15),
            paddingHorizontal: scale(8),
            textAlign: 'center',
            color: palette.gray600,
            marginTop: verticalScale(4),
            opacity: 0.85,
            includeFontPadding: false,
        },
        floatingNaam: {
            position: 'absolute',
            top: -moderateScale(28),
            minWidth: scale(120),
            paddingHorizontal: scale(8),
            paddingVertical: verticalScale(3),
            fontFamily: boldFont,
            fontSize: moderateScale(isIndic ? 16 : 15),
            lineHeight: moderateScale(isIndic ? 24 : 20),
            textAlign: 'center',
            color: palette.buttonPrimary,
            includeFontPadding: false,
        },
        belowLabel: {
            width: '100%',
            fontFamily: semiBoldFont,
            fontSize: moderateScale(isIndic ? 18 : 17),
            lineHeight: moderateScale(isIndic ? 26 : 24),
            paddingHorizontal: scale(12),
            paddingVertical: verticalScale(2),
            color: palette.secondary,
            marginTop: verticalScale(10),
            textAlign: 'center',
            includeFontPadding: false,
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
            fontFamily: boldNumFont,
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
            includeFontPadding: false,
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
            backgroundColor: 'transparent',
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
            fontFamily: boldNumFont,
            fontSize: moderateScale(16),
            lineHeight: moderateScale(20),
            color: palette.charcoalDark,
            includeFontPadding: false,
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
            includeFontPadding: false,
        },
        resetButton: {
            width: '100%',
            minHeight: verticalScale(48),
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: verticalScale(16),
        },
        resetButtonText: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(isIndic ? 15 : 14),
            lineHeight: moderateScale(isIndic ? 22 : 19),
            paddingHorizontal: scale(4),
            color: palette.white,
            textAlign: 'center',
            includeFontPadding: false,
        },
        modeSection: {
            width: '100%',
            alignItems: 'center',
        },
        manualRow: {
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
        },
    });
};

const getCachedStyles = (
    palette: AppColors,
    baseLang: string,
): MalaModeStyles => {
    const cacheKey = `${baseLang}:${buildPaletteSignature(palette)}`;
    const cached = STYLE_CACHE.get(cacheKey);
    if (cached) {
        STYLE_CACHE.delete(cacheKey);
        STYLE_CACHE.set(cacheKey, cached);
        return cached;
    }

    const created = createStyles(palette, baseLang);
    if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = STYLE_CACHE.keys().next().value;
        if (oldestKey !== undefined) {
            STYLE_CACHE.delete(oldestKey);
        }
    }
    STYLE_CACHE.set(cacheKey, created);
    return created;
};

export const useMalaModeStyles = (palette: AppColors, lang?: string) => {
    const baseLang = (lang || 'hi').split(/[-_]/)[0].toLowerCase();
    const paletteSig = buildPaletteSignature(palette);

    return useMemo(
        () => getCachedStyles(palette, baseLang),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [baseLang, paletteSig],
    );
};

export default useMalaModeStyles;