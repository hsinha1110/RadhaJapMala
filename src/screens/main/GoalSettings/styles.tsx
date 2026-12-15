
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

const resolveFont = (language: string) => {
    const baseLang = (language || 'hi').toLowerCase().split('-')[0];

    switch (baseLang) {
        case 'hi':
        case 'mr':
            return {
                regular: FontFamily.NotoSansDevanagariRegular,
                semiBold: FontFamily.NotoSansDevanagariSemiBold,
                bold: FontFamily.NotoSansDevanagariBold,
                isIndic: true,
            };

        case 'ta':
            return {
                regular: FontFamily.NotoSansTamilRegular,
                semiBold: FontFamily.NotoSansTamilSemiBold,
                bold: FontFamily.NotoSansTamilBold,
                isIndic: true,
            };

        case 'gu':
            return {
                regular: FontFamily.NotoSansGujaratiRegular,
                semiBold: FontFamily.NotoSansGujaratiSemiBold,
                bold: FontFamily.NotoSansGujaratiBold,
                isIndic: true,
            };

        case 'bn':
            return {
                regular: FontFamily.NotoSansBengaliRegular,
                semiBold: FontFamily.NotoSansBengaliSemiBold,
                bold: FontFamily.NotoSansBengaliBold,
                isIndic: true,
            };

        case 'en':
        default:
            return {
                regular: FontFamily.InterRegular,
                semiBold: FontFamily.InterSemiBold,
                bold: FontFamily.InterBold,
                isIndic: false,
            };
    }
};

export const useGoalSettingsStyles = (
    palette: AppColors,
    language: string,
) => {
    return useMemo(() => {
        const {
            regular,
            semiBold,
            bold,
            isIndic,
        } = resolveFont(language);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.background,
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
    }, [palette, language]);
};

export default useGoalSettingsStyles;
