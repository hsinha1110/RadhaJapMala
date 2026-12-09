
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors } from '@/styles/colors';
import { scale, moderateScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';

const useHomeStyles = (language: string) => {
  return useMemo(() => {
    const palette = Colors.light;

    const getFont = () => {
      switch (language) {
        case 'hi':
        case 'mr':
          return FontFamily.NotoSansDevanagariMedium;

        case 'ta':
          return FontFamily.NotoSansTamilMedium;

        case 'gu':
          return FontFamily.NotoSansGujaratiMedium;

        case 'bn':
          return FontFamily.NotoSansBengaliMedium;

        case 'en':
        default:
          return FontFamily.InterMedium;
      }
    };

    const mediumFont = getFont();

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.white,
      },

      content: {
        flex: 1,
        paddingHorizontal: scale(16),
        backgroundColor: palette.white,
      },

      welcomeText: {
        fontFamily: mediumFont,
        fontSize: moderateScale(18),
        color: palette.primary,
      },
    });
  }, [language]);
};

export default useHomeStyles;
