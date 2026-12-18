
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { AppColors } from '@/styles/colors';

import FontFamily from '@/styles/fontFamily';

import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

export type GoalSupportedLang =
    | 'hi'
    | 'en'
    | 'mr'
    | 'gu'
    | 'bn'
    | 'ta';

interface FontConfig {
    regular: string;
    semiBold: string;
    bold: string;
    isIndic: boolean;
}

const FONT_MAP: Record<GoalSupportedLang, FontConfig> = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
        bold: FontFamily.NotoSansDevanagariBold,
        isIndic: true,
    },

    mr: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
        bold: FontFamily.NotoSansDevanagariBold,
        isIndic: true,
    },

    ta: {
        regular: FontFamily.NotoSansTamilRegular,
        semiBold: FontFamily.NotoSansTamilSemiBold,
        bold: FontFamily.NotoSansTamilBold,
        isIndic: true,
    },

    gu: {
        regular: FontFamily.NotoSansGujaratiRegular,
        semiBold: FontFamily.NotoSansGujaratiSemiBold,
        bold: FontFamily.NotoSansGujaratiBold,
        isIndic: true,
    },

    bn: {
        regular: FontFamily.NotoSansBengaliRegular,
        semiBold: FontFamily.NotoSansBengaliSemiBold,
        bold: FontFamily.NotoSansBengaliBold,
        isIndic: true,
    },

    en: {
        regular: FontFamily.InterRegular,
        semiBold: FontFamily.InterSemiBold,
        bold: FontFamily.InterBold,
        isIndic: false,
    },
};

const SUPPORTED_LANG_SET = new Set<string>(
    Object.keys(FONT_MAP),
);

export const normalizeGoalLang = (
    language?: string,
): GoalSupportedLang => {
    const baseLang = (language || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

    return SUPPORTED_LANG_SET.has(baseLang)
        ? (baseLang as GoalSupportedLang)
        : 'hi';
};

export const useGoalSettingsStyles = (
    palette: AppColors,
    language: string,
) => {
    const langCode = normalizeGoalLang(language);

    return useMemo(() => {
        const {
            regular,
            semiBold,
            bold,
            isIndic,
        } = FONT_MAP[langCode];

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },

            content: {
                flex: 1,
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(16),
                paddingBottom: verticalScale(32),
                gap: verticalScale(16),
            },

            card: {
                backgroundColor: palette.surface,
                borderRadius: moderateScale(16),
                borderWidth: 1,
                borderColor: palette.inputBorder,
                paddingHorizontal: scale(20),
                paddingVertical: verticalScale(20),
                alignItems: 'center',
            },

            label: {
                fontFamily: regular,
                fontSize: moderateScale(isIndic ? 15 : 14),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.textSecondary,
                textAlign: 'center',
                includeFontPadding: false,
            },

            bigCount: {
                fontFamily: FontFamily.InterBold,
                fontSize: moderateScale(44),
                lineHeight: moderateScale(52),
                color: palette.secondary,
                marginTop: verticalScale(6),
                includeFontPadding: false,
                textAlign: 'center',
            },

            malaHint: {
                fontFamily: semiBold,
                fontSize: moderateScale(isIndic ? 14 : 13),
                lineHeight: moderateScale(isIndic ? 22 : 19),
                color: palette.primary,
                marginTop: verticalScale(4),
                marginBottom: verticalScale(20),
                textAlign: 'center',
                includeFontPadding: false,
            },

            presetGrid: {
                width: '100%',
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: scale(10),
            },

            chip: {
                minWidth: scale(74),
                paddingVertical: verticalScale(10),
                paddingHorizontal: scale(16),
                borderRadius: moderateScale(12),
                borderWidth: 1.5,
                alignItems: 'center',
                justifyContent: 'center',
            },

            chipActive: {
                backgroundColor: palette.buttonPrimary,
                borderColor: palette.secondary,
            },

            chipInactive: {
                backgroundColor: palette.surface,
                borderColor: palette.inputBorder,
            },

            chipDisabled: {
                opacity: 0.6,
            },

            chipText: {
                fontFamily: bold,
                fontSize: moderateScale(15),
                lineHeight: moderateScale(22),
                textAlign: 'center',
                includeFontPadding: false,
            },

            chipTextActive: {
                color: palette.white,
            },

            chipTextInactive: {
                color: palette.text,
            },
        });
    }, [palette, langCode]);
};

export default useGoalSettingsStyles;
