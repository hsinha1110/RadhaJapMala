
import { useMemo } from 'react';
import { StyleSheet, TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

export type MalaRingSupportedLanguage =
    | 'hi'
    | 'en'
    | 'mr'
    | 'gu'
    | 'bn'
    | 'ta';

interface FloatingNaamStyleSet {
    readonly hintText: TextStyle;
    readonly floatingNaam: TextStyle;
    readonly belowMantraText: TextStyle;
}

const SUPPORTED_LANGUAGES = new Set<string>([
    'hi', 'en', 'mr', 'gu', 'bn', 'ta',
]);

const FALLBACK_FONT = FontFamily.InterRegular || 'System';
const BOLD_FALLBACK_FONT = FontFamily.InterBold || 'System';
const MEDIUM_FALLBACK_FONT =
    FontFamily.InterMedium || FALLBACK_FONT;

const normalizeLanguage = (
    lng?: string,
): MalaRingSupportedLanguage => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase();

    return SUPPORTED_LANGUAGES.has(base)
        ? (base as MalaRingSupportedLanguage)
        : 'hi';
};

const FONT_MAP: Record<
    MalaRingSupportedLanguage,
    { regular: string; bold: string }
> = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular || FALLBACK_FONT,
        bold: FontFamily.NotoSansDevanagariBold || BOLD_FALLBACK_FONT,
    },
    mr: {
        regular: FontFamily.NotoSansDevanagariRegular || FALLBACK_FONT,
        bold: FontFamily.NotoSansDevanagariBold || BOLD_FALLBACK_FONT,
    },
    en: {
        regular: FALLBACK_FONT,
        bold: BOLD_FALLBACK_FONT,
    },
    ta: {
        regular: FontFamily.NotoSansTamilRegular || FALLBACK_FONT,
        bold: FontFamily.NotoSansTamilBold || BOLD_FALLBACK_FONT,
    },
    gu: {
        regular: FontFamily.NotoSansGujaratiRegular || FALLBACK_FONT,
        bold: FontFamily.NotoSansGujaratiBold || BOLD_FALLBACK_FONT,
    },
    bn: {
        regular: FontFamily.NotoSansBengaliRegular || FALLBACK_FONT,
        bold: FontFamily.NotoSansBengaliBold || BOLD_FALLBACK_FONT,
    },
};

const BASE_STYLES = StyleSheet.create({
    wrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    ringContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible',
    },
    svgOverflow: {
        overflow: 'visible',
    },
    centerContent: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: scale(136),
        paddingHorizontal: scale(6),
    },
    countNumber: {
        fontFamily: BOLD_FALLBACK_FONT,
        fontSize: moderateScale(38),
        lineHeight: moderateScale(44),
        textAlign: 'center',
        includeFontPadding: false,
    },
    targetText: {
        fontFamily: MEDIUM_FALLBACK_FONT,
        fontSize: moderateScale(15),
        lineHeight: moderateScale(20),
        marginTop: verticalScale(2),
        textAlign: 'center',
        includeFontPadding: false,
    },
});

const LANGUAGE_STYLE_CACHE = new Map<
    MalaRingSupportedLanguage,
    FloatingNaamStyleSet
>();

const getLanguageTextStyles = (
    lang: MalaRingSupportedLanguage,
): FloatingNaamStyleSet => {
    const cached = LANGUAGE_STYLE_CACHE.get(lang);

    if (cached) {
        return cached;
    }

    const isIndic = lang !== 'en';
    const fonts = FONT_MAP[lang];

    const created = StyleSheet.create({
        hintText: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(isIndic ? 11.5 : 11),
            lineHeight: moderateScale(isIndic ? 17 : 16),
            marginTop: verticalScale(4),
            textAlign: 'center',
            opacity: 0.85,
            includeFontPadding: false,
        },
        floatingNaam: {
            position: 'absolute',
            top: -moderateScale(26),
            fontFamily: fonts.bold,
            fontSize: moderateScale(isIndic ? 15.5 : 15),
            lineHeight: moderateScale(isIndic ? 24 : 22),
            textAlign: 'center',
            includeFontPadding: false,
        },
        belowMantraText: {
            fontFamily: fonts.regular,
            fontSize: moderateScale(isIndic ? 18.5 : 18),
            lineHeight: moderateScale(isIndic ? 27 : 25),
            marginTop: verticalScale(10),
            textAlign: 'center',
            includeFontPadding: false,
        },
    });

    LANGUAGE_STYLE_CACHE.set(lang, created);

    return created;
};

export const useMalaRingStyles = (
    controlledLanguage?: string,
) => {
    const { i18n } = useTranslation();

    const language = normalizeLanguage(
        controlledLanguage ||
        i18n.resolvedLanguage ||
        i18n.language,
    );

    return useMemo(() => {
        const langStyles = getLanguageTextStyles(language);

        return {
            ...BASE_STYLES,
            hintText: langStyles.hintText,
            floatingNaam: langStyles.floatingNaam,
            belowMantraText: langStyles.belowMantraText,
        };
    }, [language]);
};

export default useMalaRingStyles;
