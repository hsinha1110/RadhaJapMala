import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppColors, Colors, commonColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'ta' | 'gu' | 'mr';

const SUPPORTED_LANGUAGE_SET = new Set<SupportedLanguage>([
    'hi',
    'en',
    'bn',
    'ta',
    'gu',
    'mr',
]);

const INDIC_LANGUAGES = new Set<SupportedLanguage>([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

const MAX_CACHE_ENTRIES = 24;

const REGULAR_FONT_MAP: Record<SupportedLanguage, string> = {
    hi: FontFamily.NotoSansDevanagariRegular || FontFamily.InterRegular || 'System',
    mr: FontFamily.NotoSansDevanagariRegular || FontFamily.InterRegular || 'System',
    ta: FontFamily.NotoSansTamilRegular || FontFamily.InterRegular || 'System',
    gu: FontFamily.NotoSansGujaratiRegular || FontFamily.InterRegular || 'System',
    bn: FontFamily.NotoSansBengaliRegular || FontFamily.InterRegular || 'System',
    en: FontFamily.InterRegular || 'System',
};

const SEMIBOLD_FONT_MAP: Record<SupportedLanguage, string> = {
    hi: FontFamily.NotoSansDevanagariSemiBold || FontFamily.InterSemiBold || 'System',
    mr: FontFamily.NotoSansDevanagariSemiBold || FontFamily.InterSemiBold || 'System',
    ta: FontFamily.NotoSansTamilSemiBold || FontFamily.InterSemiBold || 'System',
    gu: FontFamily.NotoSansGujaratiSemiBold || FontFamily.InterSemiBold || 'System',
    bn: FontFamily.NotoSansBengaliSemiBold || FontFamily.InterSemiBold || 'System',
    en: FontFamily.InterSemiBold || 'System',
};

export const normalizeLanguage = (lng?: string): SupportedLanguage => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase() as SupportedLanguage;
    return SUPPORTED_LANGUAGE_SET.has(base) ? base : 'hi';
};

type ExitDialogStyles = ReturnType<typeof createStyles>;
const STYLE_CACHE = new Map<string, ExitDialogStyles>();

const createStyles = (
    baseLang: SupportedLanguage,
    palette: AppColors,
    isRTL: boolean,
) => {
    const isIndic = INDIC_LANGUAGES.has(baseLang);
    const regularFont = REGULAR_FONT_MAP[baseLang] ?? REGULAR_FONT_MAP.en;
    const semiBoldFont = SEMIBOLD_FONT_MAP[baseLang] ?? SEMIBOLD_FONT_MAP.en;

    const paletteRecord = palette as Record<string, string | undefined>;
    const backdropColor = paletteRecord.blackOpacity60 ?? commonColors.black;
    const shadowColor = paletteRecord.black ?? commonColors.black;
    const cardBorderColor =
        paletteRecord.cardBorder ?? palette.secondary ?? commonColors.secondary;
    const titleColor =
        paletteRecord.charcoalDark ?? palette.text ?? commonColors.textPrimary;

    return StyleSheet.create({
        backdrop: {
            flex: 1,
            backgroundColor: backdropColor,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: scale(20),
        },
        card: {
            width: '100%',
            maxWidth: moderateScale(360),
            backgroundColor: palette.surface ?? palette.white,
            borderColor: cardBorderColor,
            borderRadius: moderateScale(20),
            borderWidth: 1.2,
            paddingHorizontal: scale(20),
            paddingTop: verticalScale(20),
            paddingBottom: verticalScale(18),
            elevation: 8,
            shadowColor,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 12,
        },
        title: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(isIndic ? 18 : 17),
            lineHeight: moderateScale(isIndic ? 26 : 23),
            color: titleColor,
            textAlign: 'center',
            marginBottom: verticalScale(8),
            includeFontPadding: false,
        },
        message: {
            fontFamily: regularFont,
            fontSize: moderateScale(isIndic ? 14.5 : 14),
            lineHeight: moderateScale(isIndic ? 22 : 20),
            color: palette.textSecondary ?? palette.gray600,
            textAlign: 'center',
            marginBottom: verticalScale(20),
            includeFontPadding: false,
        },
        actionsRow: {
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            gap: scale(12),
        },
        secondaryBtnWrap: {
            flex: 1,
            minHeight: verticalScale(48),
            borderRadius: moderateScale(14),
            borderWidth: 1.2,
            borderColor: cardBorderColor,
            backgroundColor: palette.surface ?? palette.gray50,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: scale(10),
        },
        secondaryBtnText: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(isIndic ? 15.5 : 15),
            lineHeight: moderateScale(isIndic ? 22 : 20),
            color: titleColor,
            textAlign: 'center',
            includeFontPadding: false,
        },
        primaryBtnWrap: {
            flex: 1,
            minHeight: verticalScale(48),
            borderRadius: moderateScale(14),
            overflow: 'hidden',
        },
        gradientBtn: {
            flex: 1,
            minHeight: verticalScale(48),
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: scale(10),
        },
        primaryBtnText: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(isIndic ? 15.5 : 15),
            lineHeight: moderateScale(isIndic ? 22 : 20),
            color: palette.white ?? commonColors.white,
            textAlign: 'center',
            includeFontPadding: false,
        },
        pressed: {
            opacity: 0.85,
            transform: [{ scale: 0.985 }],
        },
    });
};

const getCachedStyles = (
    baseLang: SupportedLanguage,
    safePalette: AppColors,
    isRTL: boolean,
): ExitDialogStyles => {
    const paletteKey = safePalette.primary ?? 'default';
    const key = `${paletteKey}:${baseLang}:${isRTL ? 'rtl' : 'ltr'}`;
    const cached = STYLE_CACHE.get(key);
    if (cached) {
        STYLE_CACHE.delete(key);
        STYLE_CACHE.set(key, cached);
        return cached;
    }

    const created = createStyles(baseLang, safePalette, isRTL);
    if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = STYLE_CACHE.keys().next().value;
        if (oldestKey !== undefined) {
            STYLE_CACHE.delete(oldestKey);
        }
    }
    STYLE_CACHE.set(key, created);
    return created;
};

export const useExitDialogStyles = (
    language?: string,
    palette: AppColors = Colors.light,
    isRTL = false,
    lang?: string,
) => {
    const { i18n } = useTranslation();
    const safePalette = palette ?? Colors.light;

    const baseLang = normalizeLanguage(
        lang || language || i18n.resolvedLanguage || i18n.language || 'hi',
    );

    return useMemo(
        () => getCachedStyles(baseLang, safePalette, isRTL),
        [baseLang, safePalette, isRTL],
    );
};

export default useExitDialogStyles;