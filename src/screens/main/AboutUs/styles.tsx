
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

export const useAboutUsStyles = (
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

      content: {
        flex: 1,
        paddingHorizontal: scale(16),
        paddingTop: verticalScale(16),
        paddingBottom: verticalScale(24),
      },

      card: {
        backgroundColor: palette.surface,
        borderRadius: moderateScale(20),
        borderWidth: 1.4,
        borderColor: palette.inputBorder,
        paddingHorizontal: scale(24),
        paddingVertical: verticalScale(24),
        alignItems: 'center',
        gap: verticalScale(8),
      },

      logo: {
        width: moderateScale(100),
        height: moderateScale(100),
        borderRadius: moderateScale(50),
        borderWidth: 1.5,
        borderColor: palette.secondary,
        overflow: 'hidden',
        marginBottom: verticalScale(4),
      },

      title: {
        fontFamily: FontFamily.InterBold,
        fontSize: moderateScale(24),
        lineHeight: moderateScale(32),
        color: palette.secondary,
        textAlign: 'center',
      },

      subtitle: {
        fontFamily: semiBold,
        fontSize: moderateScale(isIndic ? 13.5 : 13),
        lineHeight: moderateScale(isIndic ? 21 : 19),
        color: palette.primary,
        textAlign: 'center',
      },

      description: {
        fontFamily: regular,
        fontSize: moderateScale(isIndic ? 14 : 13.5),
        lineHeight: moderateScale(isIndic ? 22 : 20),
        color: palette.textSecondary,
        textAlign: 'center',
        marginVertical: verticalScale(8),
      },

      shareButton: {
        width: '100%',
        marginTop: verticalScale(6),
        borderRadius: moderateScale(14),
        borderWidth: 1,
        borderColor: palette.inputBorder,
        overflow: 'hidden',
      },
    });
  }, [palette, language]);
};

export default useAboutUsStyles;
