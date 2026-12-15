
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
                isIndic: true,
            };

        case 'gu':
            return {
                regular: FontFamily.NotoSansGujaratiRegular,
                semiBold: FontFamily.NotoSansGujaratiSemiBold,
                isIndic: true,
            };

        case 'ta':
            return {
                regular: FontFamily.NotoSansTamilRegular,
                semiBold: FontFamily.NotoSansTamilSemiBold,
                isIndic: true,
            };

        case 'bn':
            return {
                regular: FontFamily.NotoSansBengaliRegular,
                semiBold: FontFamily.NotoSansBengaliSemiBold,
                isIndic: true,
            };

        case 'en':
        default:
            return {
                regular: FontFamily.InterRegular,
                semiBold: FontFamily.InterSemiBold,
                isIndic: false,
            };
    }
};

export const useSoundVibrationStyles = (
    palette: AppColors,
    language: string,
) => {
    return useMemo(() => {
        const {
            regular,
            semiBold,
            isIndic,
        } = resolveFont(language);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.background,
            },

            scrollView: {
                flex: 1,
                backgroundColor: palette.background,
            },

            content: {
                flexGrow: 1,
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
                overflow: 'hidden',
            },

            row: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: scale(16),
                paddingVertical: verticalScale(14),
            },

            rowDivider: {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: palette.inputBorder,
            },

            textCol: {
                flex: 1,
                paddingRight: scale(12),
            },

            title: {
                fontFamily: semiBold,
                fontSize: moderateScale(isIndic ? 16 : 15.5),
                lineHeight: moderateScale(isIndic ? 24 : 22),
                color: palette.text,
            },

            subtitle: {
                fontFamily: regular,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 20 : 18),
                color: palette.textSecondary,
                marginTop: verticalScale(2),
            },
        });
    }, [palette, language]);
};

export default useSoundVibrationStyles;
