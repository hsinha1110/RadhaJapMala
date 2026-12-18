import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';
import { AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModalProps';

const INDIC_LANGS = new Set<AartiLangCode>(['hi', 'mr', 'gu', 'bn', 'ta']);
const DARK_THEMES = new Set<ThemeType>(['dark', 'purple']);
const MAX_CACHE_ENTRIES = 24;

type FontWeight = 'medium' | 'bold';

const FONT_MAP: Record<AartiLangCode, Record<FontWeight, string>> = {
    hi: {
        medium: FontFamily.NotoSansDevanagariMedium,
        bold: FontFamily.NotoSansDevanagariBold,
    },
    mr: {
        medium: FontFamily.NotoSansDevanagariMedium,
        bold: FontFamily.NotoSansDevanagariBold,
    },
    ta: {
        medium: FontFamily.NotoSansTamilMedium,
        bold: FontFamily.NotoSansTamilBold,
    },
    gu: {
        medium: FontFamily.NotoSansGujaratiMedium,
        bold: FontFamily.NotoSansGujaratiBold,
    },
    bn: {
        medium: FontFamily.NotoSansBengaliMedium,
        bold: FontFamily.NotoSansBengaliBold,
    },
    en: {
        medium: FontFamily.InterMedium,
        bold: FontFamily.InterBold,
    },
};

type AartiRowStyles = ReturnType<typeof createStyles>;
const STYLE_CACHE = new Map<string, AartiRowStyles>();

const normalizeLang = (lang?: string): AartiLangCode => {
    const base = (lang || 'hi').split(/[-_]/)[0].toLowerCase() as AartiLangCode;
    return FONT_MAP[base] ? base : 'hi';
};

const createStyles = (langCode: AartiLangCode, safeTheme: ThemeType) => {
    const palette = (Colors[safeTheme] ?? Colors.light);
    const fonts = FONT_MAP[langCode] ?? FONT_MAP.hi;
    const isIndic = INDIC_LANGS.has(langCode);
    const isDarkTheme = DARK_THEMES.has(safeTheme);

    return StyleSheet.create({
        card: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: palette.cardBg,
            borderWidth: 1,
            borderColor: palette.cardBorder,
            borderRadius: moderateScale(16),
            paddingHorizontal: scale(16),
            paddingVertical: verticalScale(14),
        },
        cardTextWrap: {
            flex: 1,
            minWidth: 0,
            paddingRight: scale(12),
        },
        cardTitle: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(isIndic ? 18 : 17),
            lineHeight: moderateScale(isIndic ? 26 : 23),
            color: isDarkTheme ? palette.secondary : palette.primary,
            includeFontPadding: false,
        },
        cardSubtitle: {
            fontFamily: fonts.medium,
            fontSize: moderateScale(isIndic ? 14 : 13),
            lineHeight: moderateScale(isIndic ? 21 : 19),
            color: palette.textSecondary,
            marginTop: verticalScale(3),
            includeFontPadding: false,
        },
        cardChevron: {
            fontFamily: fonts.bold,
            fontSize: moderateScale(24),
            lineHeight: moderateScale(26),
            color: palette.iconPrimary,
            includeFontPadding: false,
        },
    });
};

const getCachedStyles = (
    langCode: AartiLangCode,
    safeTheme: ThemeType,
): AartiRowStyles => {
    const key = `${safeTheme}:${langCode}`;
    const cached = STYLE_CACHE.get(key);
    if (cached) {
        STYLE_CACHE.delete(key);
        STYLE_CACHE.set(key, cached);
        return cached;
    }

    const created = createStyles(langCode, safeTheme);
    if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = STYLE_CACHE.keys().next().value;
        if (oldestKey !== undefined) {
            STYLE_CACHE.delete(oldestKey);
        }
    }
    STYLE_CACHE.set(key, created);
    return created;
};

export const useAartiRowStyles = (
    language?: string,
    theme: ThemeType = 'light',
    lang?: string,
) => {
    const { i18n } = useTranslation();

    const safeTheme: ThemeType =
        theme && theme in Colors ? theme : 'light';

    const langCode = normalizeLang(
        lang || language || i18n.resolvedLanguage || i18n.language || 'hi',
    );

    return useMemo(
        () => getCachedStyles(langCode, safeTheme),
        [langCode, safeTheme],
    );
};

export default useAartiRowStyles;