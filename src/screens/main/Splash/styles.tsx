
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, verticalScale } from '@/styles/scaling';
import { FontConfig } from '@/navigation/types';


const getLanguageFonts = (language: string): FontConfig => {
  switch (language) {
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

    return StyleSheet.create({
      container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(20),
        backgroundColor: colors.background,
      },
      title: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(28),
        fontWeight: '700',
        color: colors.text,
        textAlign: isRTL ? 'right' : 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
      },
      subtitle: {
        fontFamily: fonts.regular,
        fontSize: moderateScale(15),
        marginTop: verticalScale(6),
        color: colors.textSecondary,
        textAlign: isRTL ? 'right' : 'center',
        writingDirection: isRTL ? 'rtl' : 'ltr',
      },
    });
  }, [isRTL, theme, language]);

  return styles;
};

export default useRTLStyles;
