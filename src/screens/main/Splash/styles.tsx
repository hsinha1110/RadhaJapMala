import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, verticalScale } from '@/styles/scaling';
import { FontConfig } from '@/navigation/types';

const INDIC_LANGS = ['hi', 'mr', 'gu', 'bn', 'ta'];

const getLanguageFonts = (language: string): FontConfig => {
  const baseLang = (language || 'hi').split('-')[0].toLowerCase();

  switch (baseLang) {
    case 'hi':
    case 'mr':
      return {
        regular: FontFamily.NotoSansDevanagariRegular,
        bold: FontFamily.NotoSansDevanagariBold,
      };

    case 'ta':
      return {
        regular: FontFamily.NotoSansTamilRegular,
        bold: FontFamily.NotoSansTamilBold,
      };

    case 'gu':
      return {
        regular: FontFamily.NotoSansGujaratiRegular,
        bold: FontFamily.NotoSansGujaratiBold,
      };

    case 'bn':
      return {
        regular: FontFamily.NotoSansBengaliRegular,
        bold: FontFamily.NotoSansBengaliBold,
      };

    case 'en':
    default:
      return {
        regular: FontFamily.InterRegular,
        bold: FontFamily.InterBold,
      };
  }
};

const useRTLStyles = (
  isRTL: boolean,
  theme: ThemeType,
  language: string,
) => {
  const styles = useMemo(() => {
    const colors = Colors[theme];
    const fonts = getLanguageFonts(language);
    const baseLang = (language || 'hi').split('-')[0].toLowerCase();
    const isIndic = INDIC_LANGS.includes(baseLang);

    return StyleSheet.create({
      container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(20),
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
        backgroundColor: '#E9D5F5',
        borderRadius: moderateScale(10),
        overflow: 'hidden',
        marginBottom: verticalScale(18),
      },

      loaderBar: {
        width: moderateScale(40),
        height: '100%',
        backgroundColor: '#720E78',
        borderRadius: moderateScale(10),
      },

      welcomeText: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(16),
        lineHeight: moderateScale(isIndic ? 24 : 22),
        fontWeight: '700',
        color: colors.text,
        textAlign: isRTL ? 'right' : 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
        includeFontPadding: false,
      },

      title: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(28),
        lineHeight: moderateScale(isIndic ? 40 : 36),
        fontWeight: '700',
        color: colors.text,
        textAlign: isRTL ? 'right' : 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
        includeFontPadding: false,
      },

      subtitle: {
        fontFamily: fonts.regular,
        fontSize: moderateScale(15),
        lineHeight: moderateScale(isIndic ? 24 : 21),
        marginTop: verticalScale(6),
        color: colors.textSecondary,
        textAlign: isRTL ? 'right' : 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
        includeFontPadding: false,
      },
    });
  }, [isRTL, theme, language]);

  return styles;
};

export default useRTLStyles;