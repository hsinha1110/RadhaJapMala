
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';
import { FONT_MAP } from '@/navigation/types';

type FontMapKey = keyof typeof FONT_MAP;

const INDIC_LANGUAGES = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);

const normalizeLanguage = (language: string): FontMapKey => {
    const baseLang = (language || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase();

    return Object.prototype.hasOwnProperty.call(FONT_MAP, baseLang)
        ? (baseLang as FontMapKey)
        : 'en';
};

const PAD_H_16 = scale(16);
const PAD_H_18 = scale(18);
const PAD_TOP_16 = verticalScale(16);
const PAD_BOTTOM_32 = verticalScale(32);

const CARD_RADIUS = moderateScale(16);
const BTN_RADIUS = moderateScale(12);

export const useDataBackupStyles = (
    palette: AppColors,
    language: string,
) => {
    const baseLang = normalizeLanguage(language);

    return useMemo(() => {
        const fontSet = FONT_MAP[baseLang] ?? FONT_MAP.en;

        const regular = fontSet.regular;
        const semiBold = fontSet.semiBold;

        const bold =
            'bold' in fontSet && typeof fontSet.bold === 'string'
                ? fontSet.bold
                : semiBold || FontFamily.InterBold;

        const isIndic = INDIC_LANGUAGES.has(baseLang);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },

            content: {
                flex: 1,
                paddingHorizontal: PAD_H_16,
                paddingTop: PAD_TOP_16,
                paddingBottom: PAD_BOTTOM_32,
            },

            card: {
                backgroundColor: palette.surface,
                borderRadius: CARD_RADIUS,
                borderWidth: 1,
                borderColor: palette.inputBorder,
                paddingHorizontal: PAD_H_18,
                paddingVertical: verticalScale(18),
                gap: verticalScale(12),
            },

            title: {
                fontFamily: bold,
                fontSize: moderateScale(isIndic ? 18 : 17),
                lineHeight: moderateScale(isIndic ? 26 : 24),
                color: palette.text,
                includeFontPadding: false,
            },

            desc: {
                fontFamily: regular,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.textSecondary,
                includeFontPadding: false,
            },

            verifiedText: {
                fontFamily: semiBold,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 20 : 18),
                color: palette.success,
                includeFontPadding: false,
            },

            primaryBtn: {
                width: '100%',
                borderRadius: BTN_RADIUS,
                marginTop: verticalScale(4),
            },

            dangerBtn: {
                backgroundColor: palette.transparent,
                borderWidth: 1,
                borderColor: palette.error,
                paddingVertical: verticalScale(11),
                paddingHorizontal: PAD_H_16,
                borderRadius: BTN_RADIUS,
                alignItems: 'center',
                justifyContent: 'center',
            },

            dangerBtnText: {
                fontFamily: bold,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 22 : 19),
                color: palette.error,
                textAlign: 'center',
                includeFontPadding: false,
            },
        });
    }, [palette, baseLang]);
};

export default useDataBackupStyles;
