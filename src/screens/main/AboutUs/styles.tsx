
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
  moderateScale,
  scale,
  verticalScale,
} from '@/styles/scaling';

interface FontPair {
  regular: string;
  semiBold: string;
}

const FONT_MAP: Record<string, FontPair> = {
  hi: {
    regular: FontFamily.NotoSansDevanagariRegular,
    semiBold: FontFamily.NotoSansDevanagariSemiBold,
  },
  mr: {
    regular: FontFamily.NotoSansDevanagariRegular,
    semiBold: FontFamily.NotoSansDevanagariSemiBold,
  },
  gu: {
    regular: FontFamily.NotoSansGujaratiRegular,
    semiBold: FontFamily.NotoSansGujaratiSemiBold,
  },
  ta: {
    regular: FontFamily.NotoSansTamilRegular,
    semiBold: FontFamily.NotoSansTamilSemiBold,
  },
  bn: {
    regular: FontFamily.NotoSansBengaliRegular,
    semiBold: FontFamily.NotoSansBengaliSemiBold,
  },
  en: {
    regular: FontFamily.InterRegular,
    semiBold: FontFamily.InterSemiBold,
  },
};

const INDIC_LANGS = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);

const normalizeLanguage = (language: string): string => {
  const baseLang = (language || 'hi')
    .split(/[-_]/)[0]
    .trim()
    .toLowerCase();

  return Object.prototype.hasOwnProperty.call(FONT_MAP, baseLang)
    ? baseLang
    : 'en';
};

export const useAboutUsStyles = (
  palette: AppColors,
  language: string,
) => {
  const baseLang = normalizeLanguage(language);

  return useMemo(() => {
    const { regular, semiBold } = FONT_MAP[baseLang];
    const isIndic = INDIC_LANGS.has(baseLang);

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.white,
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
        includeFontPadding: false,
      },

      subtitle: {
        fontFamily: semiBold,
        fontSize: moderateScale(isIndic ? 13.5 : 13),
        lineHeight: moderateScale(isIndic ? 21 : 19),
        color: palette.primary,
        textAlign: 'center',
        includeFontPadding: false,
      },

      description: {
        fontFamily: regular,
        fontSize: moderateScale(isIndic ? 14 : 13.5),
        lineHeight: moderateScale(isIndic ? 22 : 20),
        color: palette.textSecondary,
        textAlign: 'center',
        marginVertical: verticalScale(8),
        includeFontPadding: false,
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
  }, [palette, baseLang]);
};

export default useAboutUsStyles;
