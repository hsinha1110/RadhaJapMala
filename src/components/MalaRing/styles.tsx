import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

export type MalaRingSupportedLanguage = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

interface FloatingNaamStyleSet {
    readonly hintText: TextStyle;
    readonly floatingNaam: TextStyle;
    readonly belowMantraText: TextStyle;
}

const SUPPORTED_LANGUAGES = new Set<MalaRingSupportedLanguage>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

const FALLBACK_FONT = FontFamily.InterRegular || 'System';
const BOLD_FALLBACK_FONT = FontFamily.InterBold || 'System';
const MEDIUM_FALLBACK_FONT = FontFamily.InterMedium || FALLBACK_FONT;

const normalizeLanguage = (lng?: string): MalaRingSupportedLanguage => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase() as MalaRingSupportedLanguage;
    return SUPPORTED_LANGUAGES.has(base) ? base : 'hi';
};

const resolveRegularFont = (lang: MalaRingSupportedLanguage): string => {
    switch (lang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariRegular || FALLBACK_FONT;
        case 'ta':
            return FontFamily.NotoSansTamilRegular || FALLBACK_FONT;
        case 'gu':
            return FontFamily.NotoSansGujaratiRegular || FALLBACK_FONT;
        case 'bn':
            return FontFamily.NotoSansBengaliRegular || FALLBACK_FONT;
        case 'en':
        default:
            return FALLBACK_FONT;
    }
};

const resolveBoldFont = (lang: MalaRingSupportedLanguage): string => {
    switch (lang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariBold || BOLD_FALLBACK_FONT;
        case 'ta':
            return FontFamily.NotoSansTamilBold || BOLD_FALLBACK_FONT;
        case 'gu':
            return FontFamily.NotoSansGujaratiBold || BOLD_FALLBACK_FONT;
        case 'bn':
            return FontFamily.NotoSansBengaliBold || BOLD_FALLBACK_FONT;
        case 'en':
        default:
            return BOLD_FALLBACK_FONT;
    }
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
    const regularFont = resolveRegularFont(lang);
    const boldFont = resolveBoldFont(lang);

    const created = StyleSheet.create({
        hintText: {
            fontFamily: regularFont,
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
            fontFamily: boldFont,
            fontSize: moderateScale(isIndic ? 15.5 : 15),
            lineHeight: moderateScale(isIndic ? 24 : 22),
            textAlign: 'center',
            includeFontPadding: false,
        },
        belowMantraText: {
            fontFamily: regularFont,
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

export const useMalaRingStyles = (controlledLanguage?: string) => {
    const { i18n } = useTranslation();

    const [activeLang, setActiveLang] = useState<MalaRingSupportedLanguage>(() =>
        normalizeLanguage(
            controlledLanguage || i18n.resolvedLanguage || i18n.language,
        ),
    );

    useEffect(() => {
        if (controlledLanguage) {
            const next = normalizeLanguage(controlledLanguage);
            setActiveLang(prev => (prev === next ? prev : next));
            return;
        }

        const handleLanguageChanged = (lng?: string) => {
            const next = normalizeLanguage(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        handleLanguageChanged();
        i18n.on('languageChanged', handleLanguageChanged);
        return () => {
            i18n.off('languageChanged', handleLanguageChanged);
        };
    }, [controlledLanguage, i18n]);

    return useMemo(() => {
        const langStyles = getLanguageTextStyles(activeLang);
        return {
            wrapper: BASE_STYLES.wrapper,
            ringContainer: BASE_STYLES.ringContainer,
            svgOverflow: BASE_STYLES.svgOverflow,
            centerContent: BASE_STYLES.centerContent,
            countNumber: BASE_STYLES.countNumber,
            targetText: BASE_STYLES.targetText,
            hintText: langStyles.hintText,
            floatingNaam: langStyles.floatingNaam,
            belowMantraText: langStyles.belowMantraText,
        };
    }, [activeLang]);
};

export default useMalaRingStyles;