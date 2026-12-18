
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import { moderateScale, verticalScale } from '@/styles/scaling';
import type { FontConfig } from '@/navigation/types';
import FontFamily from '@/styles/fontFamily';

const INDIC_LANGS = new Set(['hi', 'mr', 'gu', 'bn', 'ta']);

const getBaseLanguage = (language: string): string =>
  language.split('-')[0].trim().toLowerCase();

const getLanguageFonts = (baseLang: string): FontConfig => {
  const fallbackRegular = FontFamily.InterRegular || 'System';
  const fallbackBold = FontFamily.InterBold || fallbackRegular;

  const fontConfig: Record<string, FontConfig> = {
    hi: {
      regular: FontFamily.NotoSansDevanagariRegular || fallbackRegular,
      bold:
        FontFamily.NotoSansDevanagariBold ||
        FontFamily.NotoSansDevanagariRegular ||
        fallbackBold,
    },
    mr: {
      regular: FontFamily.NotoSansDevanagariRegular || fallbackRegular,
      bold:
        FontFamily.NotoSansDevanagariBold ||
        FontFamily.NotoSansDevanagariRegular ||
        fallbackBold,
    },
    ta: {
      regular: FontFamily.NotoSansTamilRegular || fallbackRegular,
      bold:
        FontFamily.NotoSansTamilBold ||
        FontFamily.NotoSansTamilRegular ||
        fallbackBold,
    },
    gu: {
      regular: FontFamily.NotoSansGujaratiRegular || fallbackRegular,
      bold:
        FontFamily.NotoSansGujaratiBold ||
        FontFamily.NotoSansGujaratiRegular ||
        fallbackBold,
    },
    bn: {
      regular: FontFamily.NotoSansBengaliRegular || fallbackRegular,
      bold:
        FontFamily.NotoSansBengaliBold ||
        FontFamily.NotoSansBengaliRegular ||
        fallbackBold,
    },
  };

  return (
    fontConfig[baseLang] || {
      regular: fallbackRegular,
      bold: fallbackBold,
    }
  );
};

const useRTLStyles = (
  isRTL: boolean,
  theme: ThemeType,
  language: string,
) => {
  return useMemo(() => {
    const colors = Colors[theme] || Colors.light;
    const palette = colors as Record<string, string>;

    const baseLang = getBaseLanguage(language || 'hi');
    const fonts = getLanguageFonts(baseLang);
    const isIndic = INDIC_LANGS.has(baseLang);

    const loaderTrackColor =
      palette.sankalpTrack ?? palette.purpleWash ?? '#E9D5F5';

    const loaderBarColor =
      palette.purpleVelvet ?? palette.primary ?? '#720E78';

    return StyleSheet.create({
      container: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(24),
        backgroundColor: colors.white,
      },

      logo: {
        width: moderateScale(150),
        height: moderateScale(150),
        marginBottom: verticalScale(24),
      },

      loaderTrack: {
        width: moderateScale(140),
        height: verticalScale(5),
        backgroundColor: loaderTrackColor,
        borderRadius: moderateScale(10),
        overflow: 'hidden',
        marginBottom: verticalScale(18),
      },

      loaderBar: {
        width: moderateScale(40),
        height: '100%',
        backgroundColor: loaderBarColor,
        borderRadius: moderateScale(10),
      },

      title: {
        width: '100%',
        fontFamily: fonts.bold,
        fontSize: moderateScale(isIndic ? 21 : 22),
        lineHeight: moderateScale(isIndic ? 36 : 30),
        color: colors.text,
        textAlign: 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
        includeFontPadding: true,
        paddingHorizontal: moderateScale(4),
      },

      subtitle: {
        width: '100%',
        fontFamily: fonts.regular,
        fontSize: moderateScale(14),
        lineHeight: moderateScale(isIndic ? 26 : 20),
        marginTop: verticalScale(8),
        color: colors.textSecondary,
        textAlign: 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
        includeFontPadding: true,
        paddingHorizontal: moderateScale(4),
      },
    });
  }, [isRTL, theme, language]);
};

export default useRTLStyles;
