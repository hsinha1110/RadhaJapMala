
import { useMemo } from 'react';

import { StyleSheet } from 'react-native';

import {
    AppColors,
    Colors,
    ThemeType,
} from '@/styles/colors';

import FontFamily from '@/styles/fontFamily';

import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

const INDIC_LANGUAGES = new Set([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

const FONT_MAP = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular,
        medium: FontFamily.NotoSansDevanagariMedium,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    mr: {
        regular: FontFamily.NotoSansDevanagariRegular,
        medium: FontFamily.NotoSansDevanagariMedium,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    ta: {
        regular: FontFamily.NotoSansTamilRegular,
        medium: FontFamily.NotoSansTamilMedium,
        semiBold: FontFamily.NotoSansTamilSemiBold,
    },
    gu: {
        regular: FontFamily.NotoSansGujaratiRegular,
        medium: FontFamily.NotoSansGujaratiMedium,
        semiBold: FontFamily.NotoSansGujaratiSemiBold,
    },
    bn: {
        regular: FontFamily.NotoSansBengaliRegular,
        medium: FontFamily.NotoSansBengaliMedium,
        semiBold: FontFamily.NotoSansBengaliSemiBold,
    },
    en: {
        regular: FontFamily.InterRegular,
        medium: FontFamily.InterMedium,
        semiBold: FontFamily.InterSemiBold,
    },
} as const;

type SupportedLanguage = keyof typeof FONT_MAP;

const normalizeLanguage = (
    language: string,
): SupportedLanguage => {
    const baseLang = (language || 'hi')
        .split('-')[0]
        .toLowerCase();

    return Object.prototype.hasOwnProperty.call(
        FONT_MAP,
        baseLang,
    )
        ? (baseLang as SupportedLanguage)
        : 'en';
};

const useLanguageSelectModalStyles = (
    theme: ThemeType,
    language: string,
) => {
    const baseLang = normalizeLanguage(language);

    return useMemo(() => {
        const palette = (
            Colors[theme] ?? Colors.light
        ) as AppColors;

        const isIndic = INDIC_LANGUAGES.has(baseLang);

        const fonts = FONT_MAP[baseLang];

        return StyleSheet.create({
            modalBackdrop: {
                flex: 1,
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                justifyContent: 'center',
                paddingHorizontal: scale(20),
            },

            modalCard: {
                backgroundColor: palette.cardBg,
                borderRadius: moderateScale(18),
                borderWidth: 1.2,
                borderColor: palette.secondary,
                padding: moderateScale(18),
            },

            modalHeader: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: verticalScale(12),
            },

            modalTitle: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(isIndic ? 16 : 15),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.textPrimary,
            },

            languageOptionRow: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: verticalScale(10),
                paddingHorizontal: scale(12),
                borderRadius: moderateScale(12),
                borderWidth: 1,
                borderColor: palette.secondary,
                marginBottom: verticalScale(8),
                backgroundColor: palette.background,
            },

            languageOptionRowSelected: {
                borderColor: palette.primary,
                backgroundColor: palette.accent,
            },

            languageOptionLeft: {
                flex: 1,
                marginRight: scale(8),
            },

            languageOptionText: {
                fontFamily: fonts.medium,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                color: palette.textPrimary,
            },

            languageOptionTextSelected: {
                fontFamily: fonts.semiBold,
                color: palette.primary,
            },

            languageSubtitleText: {
                fontFamily: fonts.regular,
                fontSize: moderateScale(11.5),
                color: palette.textSecondary,
                marginTop: verticalScale(1),
            },

            radioOuter: {
                width: moderateScale(18),
                height: moderateScale(18),
                borderRadius: moderateScale(9),
                borderWidth: 2,
                borderColor: palette.textSecondary,
                alignItems: 'center',
                justifyContent: 'center',
            },

            radioOuterSelected: {
                borderColor: palette.primary,
            },

            radioInner: {
                width: moderateScale(9),
                height: moderateScale(9),
                borderRadius: moderateScale(4.5),
                backgroundColor: palette.primary,
            },
        });
    }, [theme, baseLang]);
};

export default useLanguageSelectModalStyles;
