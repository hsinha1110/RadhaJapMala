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

export type SadhanaSupportedLanguage = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

const SUPPORTED_LANGUAGES = new Set<SadhanaSupportedLanguage>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

const INDIC_LANGUAGES = new Set<SadhanaSupportedLanguage>([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

const normalizeLanguage = (lng?: string): SadhanaSupportedLanguage => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase() as SadhanaSupportedLanguage;
    return SUPPORTED_LANGUAGES.has(base) ? base : 'hi';
};

const resolveRegularFont = (lang: SadhanaSupportedLanguage): string => {
    switch (lang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariRegular || FontFamily.InterRegular;
        case 'ta':
            return FontFamily.NotoSansTamilRegular || FontFamily.InterRegular;
        case 'gu':
            return FontFamily.NotoSansGujaratiRegular || FontFamily.InterRegular;
        case 'bn':
            return FontFamily.NotoSansBengaliRegular || FontFamily.InterRegular;
        case 'en':
        default:
            return FontFamily.InterRegular;
    }
};

const resolveSemiBoldFont = (lang: SadhanaSupportedLanguage): string => {
    switch (lang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariSemiBold || FontFamily.InterSemiBold;
        case 'ta':
            return FontFamily.NotoSansTamilSemiBold || FontFamily.InterSemiBold;
        case 'gu':
            return FontFamily.NotoSansGujaratiSemiBold || FontFamily.InterSemiBold;
        case 'bn':
            return FontFamily.NotoSansBengaliSemiBold || FontFamily.InterSemiBold;
        case 'en':
        default:
            return FontFamily.InterSemiBold;
    }
};

const STYLE_CACHE = new Map<string, ReturnType<typeof StyleSheet.create>>();

const buildStyles = (theme: ThemeType, lang: SadhanaSupportedLanguage) => {
    const key = `${theme}:${lang}`;
    const cached = STYLE_CACHE.get(key);
    if (cached) {
        return cached;
    }

    const palette = (Colors[theme] ?? Colors.light) as AppColors;
    const isIndic = INDIC_LANGUAGES.has(lang);
    const semiBoldFont = resolveSemiBoldFont(lang);
    const regularFont = resolveRegularFont(lang);

    const created = StyleSheet.create({
        card: {
            marginTop: verticalScale(14),
            backgroundColor: palette.cardBg,
            borderWidth: 1.2,
            borderColor: palette.secondary,
            borderRadius: moderateScale(16),
            paddingVertical: verticalScale(14),
            paddingHorizontal: scale(12),
            shadowColor: palette.black,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 5,
            elevation: 2,
        },

        title: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(isIndic ? 14 : 13),
            lineHeight: moderateScale(isIndic ? 20 : 18),
            color: palette.textPrimary,
            marginBottom: verticalScale(10),
        },

        row: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },

        item: {
            flex: 1,
            alignItems: 'center',
            paddingHorizontal: scale(6),
        },

        value: {
            fontFamily: semiBoldFont,
            fontSize: moderateScale(17),
            lineHeight: moderateScale(22),
            color: palette.headerBadgeIcon,
        },

        label: {
            fontFamily: regularFont,
            fontSize: moderateScale(10),
            lineHeight: moderateScale(isIndic ? 17 : 16),
            color: palette.textSecondary,
            marginTop: verticalScale(2),
            textAlign: 'center',
        },

        divider: {
            width: 1,
            height: verticalScale(28),
            marginHorizontal: scale(4),
            backgroundColor: palette.secondary,
        },
    });

    STYLE_CACHE.set(key, created);
    return created;
};

const useSadhanaSummaryCardStyles = (
    theme: ThemeType,
    controlledLanguage?: string,
) => {
    const { i18n } = useTranslation();

    const [activeLang, setActiveLang] = useState<SadhanaSupportedLanguage>(() =>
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

    return useMemo(() => buildStyles(theme, activeLang), [theme, activeLang]);
};

export default useSadhanaSummaryCardStyles;