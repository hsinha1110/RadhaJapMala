import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModal';
import { Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

const INDIC_LANGS = new Set<AartiLangCode>(['hi', 'mr', 'gu', 'bn', 'ta']);
const DARK_THEMES = new Set<ThemeType>(['dark', 'purple']);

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

const normalizeLang = (lang?: string): AartiLangCode => {
    const base = (lang || 'hi').split('-')[0].toLowerCase() as AartiLangCode;
    return FONT_MAP[base] ? base : 'hi';
};

export const useAartiRowStyles = (
    language: string,
    theme: ThemeType = 'light',
) => {
    const langCode = normalizeLang(language);
    const isIndic = INDIC_LANGS.has(langCode);

    return useMemo(() => {
        const palette = Colors[theme] ?? Colors.light;
        const fonts = FONT_MAP[langCode] ?? FONT_MAP.hi;
        const isDarkTheme = DARK_THEMES.has(theme);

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
    }, [langCode, isIndic, theme]);
};

export default useAartiRowStyles;