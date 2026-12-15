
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

        case 'gu':
            return {
                regular: FontFamily.NotoSansGujaratiRegular,
                semiBold: FontFamily.NotoSansGujaratiSemiBold,
                bold: FontFamily.NotoSansGujaratiBold,
                isIndic: true,
            };

        case 'ta':
            return {
                regular: FontFamily.NotoSansTamilRegular,
                semiBold: FontFamily.NotoSansTamilSemiBold,
                bold: FontFamily.NotoSansTamilBold,
                isIndic: true,
            };

        case 'bn':
            return {
                regular: FontFamily.NotoSansBengaliRegular,
                semiBold: FontFamily.NotoSansBengaliSemiBold,
                bold: FontFamily.NotoSansBengaliBold,
                isIndic: true,
            };

        default:
            return {
                regular: FontFamily.InterRegular,
                semiBold: FontFamily.InterSemiBold,
                bold: FontFamily.InterBold,
                isIndic: false,
            };
    }
};

export const useDataBackupStyles = (
    palette: AppColors,
    language: string,
) => {
    return useMemo(() => {
        const { regular, semiBold, bold, isIndic } = resolveFont(language);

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
            },

            card: {
                backgroundColor: palette.surface,
                borderRadius: moderateScale(16),
                borderWidth: 1,
                borderColor: palette.inputBorder,
                paddingHorizontal: scale(18),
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
            },

            verifiedText: {
                fontFamily: semiBold,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 20 : 18),
                color: palette.success,
            },

            primaryBtn: {
                width: '100%',
                borderRadius: moderateScale(12),
                marginTop: verticalScale(4),
            },

            dangerBtn: {
                backgroundColor: palette.transparent,
                borderWidth: 1,
                borderColor: palette.error,
                paddingVertical: verticalScale(11),
                paddingHorizontal: scale(16),
                borderRadius: moderateScale(12),
                alignItems: 'center',
                justifyContent: 'center',
            },

            dangerBtnText: {
                fontFamily: bold,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 22 : 19),
                color: palette.error,
                textAlign: 'center',
            },
        });
    }, [palette, language]);
};

export default useDataBackupStyles;
