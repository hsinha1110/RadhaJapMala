
import { useMemo } from 'react';

import { StyleSheet } from 'react-native';

import type { AppColors } from '@/styles/colors';

import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

import {
    INDIC_LANGUAGES,
    type SupportedLang,
} from '@/navigation/types';

import { FONT_MAP } from '@/constants/data';

const normalizeLang = (
    language?: string,
): SupportedLang => {
    const base = (language || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

    return base in FONT_MAP
        ? (base as SupportedLang)
        : 'hi';
};

// Static dimensions
const PAD_H = scale(16);
const CARD_PAD_H = scale(18);
const CARD_PAD_V = verticalScale(18);
const CARD_RADIUS = moderateScale(16);

export const usePrivacyPolicyStyles = (
    palette: AppColors,
    language: string,
) => {
    const langCode = normalizeLang(language);

    const isIndic = INDIC_LANGUAGES.has(langCode);

    return useMemo(() => {
        const fonts = FONT_MAP[langCode] ?? FONT_MAP.hi;

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },

            scrollView: {
                flex: 1,
                backgroundColor: palette.white,
            },

            content: {
                flexGrow: 1,
                paddingHorizontal: PAD_H,
                paddingTop: verticalScale(16),
                paddingBottom: verticalScale(32),
            },

            card: {
                backgroundColor: palette.cardBg,
                borderRadius: CARD_RADIUS,
                borderWidth: 1,
                borderColor: palette.cardBorder,
                paddingHorizontal: CARD_PAD_H,
                paddingVertical: CARD_PAD_V,
                gap: verticalScale(12),
            },

            heading: {
                fontFamily: fonts.bold,
                fontSize: moderateScale(
                    isIndic ? 18 : 17.5,
                ),
                lineHeight: moderateScale(
                    isIndic ? 25 : 24,
                ),
                color: palette.text,
                includeFontPadding: false,
            },

            paragraph: {
                fontFamily: fonts.regular,
                fontSize: moderateScale(
                    isIndic ? 14 : 13.5,
                ),
                lineHeight: moderateScale(
                    isIndic ? 22 : 20,
                ),
                color: palette.textSecondary,
                includeFontPadding: false,
            },
        });
    }, [palette, langCode, isIndic]);
};

export default usePrivacyPolicyStyles;
