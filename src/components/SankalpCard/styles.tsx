import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

export type SankalpSupportedLanguage = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

const SUPPORTED_LANGUAGES = new Set<SankalpSupportedLanguage>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

const INDIC_LANGUAGES = new Set<SankalpSupportedLanguage>([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

const normalizeLanguage = (lng?: string): SankalpSupportedLanguage => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase() as SankalpSupportedLanguage;
    return SUPPORTED_LANGUAGES.has(base) ? base : 'hi';
};

const resolveFont = (
    lang: SankalpSupportedLanguage,
    weight: 'regular' | 'medium' | 'semiBold' | 'bold',
): string => {
    switch (lang) {
        case 'hi':
        case 'mr':
            if (weight === 'bold') {
                return FontFamily.NotoSansDevanagariBold || FontFamily.InterBold;
            }
            if (weight === 'semiBold') {
                return (
                    FontFamily.NotoSansDevanagariSemiBold ||
                    FontFamily.InterSemiBold
                );
            }
            if (weight === 'medium') {
                return (
                    FontFamily.NotoSansDevanagariMedium || FontFamily.InterMedium
                );
            }
            return (
                FontFamily.NotoSansDevanagariRegular || FontFamily.InterRegular
            );
        case 'ta':
            if (weight === 'bold') {
                return FontFamily.NotoSansTamilBold || FontFamily.InterBold;
            }
            if (weight === 'semiBold') {
                return FontFamily.NotoSansTamilSemiBold || FontFamily.InterSemiBold;
            }
            if (weight === 'medium') {
                return FontFamily.NotoSansTamilMedium || FontFamily.InterMedium;
            }
            return FontFamily.NotoSansTamilRegular || FontFamily.InterRegular;
        case 'gu':
            if (weight === 'bold') {
                return FontFamily.NotoSansGujaratiBold || FontFamily.InterBold;
            }
            if (weight === 'semiBold') {
                return (
                    FontFamily.NotoSansGujaratiSemiBold || FontFamily.InterSemiBold
                );
            }
            if (weight === 'medium') {
                return FontFamily.NotoSansGujaratiMedium || FontFamily.InterMedium;
            }
            return (
                FontFamily.NotoSansGujaratiRegular || FontFamily.InterRegular
            );
        case 'bn':
            if (weight === 'bold') {
                return FontFamily.NotoSansBengaliBold || FontFamily.InterBold;
            }
            if (weight === 'semiBold') {
                return (
                    FontFamily.NotoSansBengaliSemiBold || FontFamily.InterSemiBold
                );
            }
            if (weight === 'medium') {
                return (
                    FontFamily.NotoSansBengaliMedium || FontFamily.InterMedium
                );
            }
            return (
                FontFamily.NotoSansBengaliRegular || FontFamily.InterRegular
            );
        case 'en':
        default:
            if (weight === 'bold') {
                return FontFamily.InterBold;
            }
            if (weight === 'semiBold') {
                return FontFamily.InterSemiBold;
            }
            if (weight === 'medium') {
                return FontFamily.InterMedium;
            }
            return FontFamily.InterRegular;
    }
};

const STYLE_CACHE = new Map<string, ReturnType<typeof StyleSheet.create>>();

const buildStyles = (
    isRTL: boolean,
    theme: ThemeType,
    lang: SankalpSupportedLanguage,
) => {
    const key = `${isRTL ? 'rtl' : 'ltr'}:${theme}:${lang}`;
    const cached = STYLE_CACHE.get(key);
    if (cached) {
        return cached;
    }

    const palette = (Colors[theme] ?? Colors.light) as AppColors;
    const isIndic = INDIC_LANGUAGES.has(lang);

    const regularFont = resolveFont(lang, 'regular');
    const mediumFont = resolveFont(lang, 'medium');
    const semiBoldFont = resolveFont(lang, 'semiBold');
    const boldFont = resolveFont(lang, 'bold');

    const created = StyleSheet.create({
        card: {
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: palette.gray100,
            borderWidth: 1.5,
            borderColor: palette.secondary,
            borderRadius: moderateScale(16),
            paddingVertical: verticalScale(16),
            paddingHorizontal: scale(18),
            shadowColor: palette.charcoalDark,
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
            marginTop: moderateScale(10),
        },

        leftContent: {
            flex: 1,
            paddingRight: isRTL ? 0 : scale(12),
            paddingLeft: isRTL ? scale(12) : 0,
            justifyContent: 'center',
        },

        label: {
            fontFamily: mediumFont,
            fontSize: moderateScale(isIndic ? 15 : 14),
            lineHeight: moderateScale(isIndic ? 21 : 19),
            color: palette.gray600,
            marginBottom: verticalScale(2),
        },

        targetCountText: {
            fontFamily: boldFont,
            fontSize: moderateScale(isIndic ? 22 : 21),
            lineHeight: moderateScale(isIndic ? 29 : 27),
            color: palette.charcoalDark,
            marginBottom: verticalScale(2),
        },

        mantraName: {
            fontFamily: regularFont,
            fontSize: moderateScale(isIndic ? 15.5 : 14.5),
            lineHeight: moderateScale(isIndic ? 22 : 20),
            color: palette.gray600,
        },

        progressWrapper: {
            width: Math.round(moderateScale(78)),
            height: Math.round(moderateScale(78)),
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
        },

        svgOverflow: {
            overflow: 'visible',
        },

        innerOmCircle: {
            position: 'absolute',
            width: moderateScale(54),
            height: moderateScale(54),
            borderRadius: moderateScale(27),
            backgroundColor: palette.accent,
            borderWidth: 1,
            borderColor: palette.secondary,
            alignItems: 'center',
            justifyContent: 'center',
        },

        omSymbol: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(12.5),
            lineHeight: moderateScale(16),
            color: palette.headerBadgeIcon,
            textAlign: 'center',
            includeFontPadding: false,
        },
    });

    STYLE_CACHE.set(key, created);
    return created;
};

const useSankalpCardStyles = (
    isRTL: boolean,
    theme: ThemeType,
    controlledLanguage?: string,
) => {
    const { i18n } = useTranslation();

    const [activeLang, setActiveLang] = useState<SankalpSupportedLanguage>(() =>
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

    return useMemo(
        () => buildStyles(isRTL, theme, activeLang),
        [isRTL, theme, activeLang],
    );
};

export default useSankalpCardStyles;