
import { useMemo } from 'react';

import {
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import { Colors } from '@/styles/colors';
import type {
  AppColors,
  ThemeType,
} from '@/styles/colors';

import {
  moderateScale,
  scale,
  verticalScale,
} from '@/styles/scaling';

import FontFamily from '@/styles/fontFamily';

const INDIC_LANGS = new Set([
  'hi',
  'mr',
  'gu',
  'bn',
  'ta',
]);

type FontWeight =
  | 'Regular'
  | 'Medium'
  | 'SemiBold'
  | 'Bold';

type LanguageFonts = Record<FontWeight, string>;

const normalizeLanguage = (language: string): string =>
  (language || 'hi')
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];

const getLanguageFonts = (
  baseLang: string,
): LanguageFonts => {
  switch (baseLang) {
    case 'hi':
    case 'mr':
      return {
        Regular: FontFamily.NotoSansDevanagariRegular,
        Medium: FontFamily.NotoSansDevanagariMedium,
        SemiBold: FontFamily.NotoSansDevanagariSemiBold,
        Bold: FontFamily.NotoSansDevanagariBold,
      };

    case 'bn':
      return {
        Regular: FontFamily.NotoSansBengaliRegular,
        Medium: FontFamily.NotoSansBengaliMedium,
        SemiBold: FontFamily.NotoSansBengaliSemiBold,
        Bold: FontFamily.NotoSansBengaliBold,
      };

    case 'ta':
      return {
        Regular: FontFamily.NotoSansTamilRegular,
        Medium: FontFamily.NotoSansTamilMedium,
        SemiBold: FontFamily.NotoSansTamilSemiBold,
        Bold: FontFamily.NotoSansTamilBold,
      };

    case 'gu':
      return {
        Regular: FontFamily.NotoSansGujaratiRegular,
        Medium: FontFamily.NotoSansGujaratiMedium,
        SemiBold: FontFamily.NotoSansGujaratiSemiBold,
        Bold: FontFamily.NotoSansGujaratiBold,
      };

    case 'en':
    default:
      return {
        Regular: FontFamily.InterRegular,
        Medium: FontFamily.InterMedium,
        SemiBold: FontFamily.InterSemiBold,
        Bold: FontFamily.InterBold,
      };
  }
};

const useOnboardingStyles = (
  isRTL: boolean,
  theme: ThemeType = 'lightPurple',
  language: string = 'hi',
) => {
  const { width } = useWindowDimensions();

  const baseLang = normalizeLanguage(language);

  return useMemo(() => {
    const activeTheme: ThemeType =
      theme && theme in Colors
        ? theme
        : 'lightPurple';

    const palette: AppColors =
      Colors[activeTheme] ?? Colors.lightPurple;

    const isDarkLike =
      activeTheme === 'dark' ||
      activeTheme === 'purple';

    const radioSize = moderateScale(24);

    const languageRowHeight = verticalScale(52);

    const fonts = getLanguageFonts(baseLang);

    const isIndicLanguage =
      INDIC_LANGS.has(baseLang);

    const isTamil = baseLang === 'ta';

    const headingLineHeight = moderateScale(
      isIndicLanguage
        ? 42
        : isTamil
          ? 38
          : 36,
    );

    const descriptionLineHeight = moderateScale(
      isIndicLanguage
        ? 28
        : isTamil
          ? 26
          : 24,
    );

    const selectedItemBg =
      activeTheme === 'purple'
        ? palette.darkPurpleElevated
        : activeTheme === 'dark'
          ? palette.charcoalDark
          : palette.accent;

    const selectedItemBorder = isDarkLike
      ? palette.secondary
      : palette.primary;

    const selectedTextColor = isDarkLike
      ? palette.white
      : palette.text;

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.white,
      },

      slide: {
        width,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingHorizontal: scale(24),
        paddingTop: verticalScale(12),
        paddingBottom: verticalScale(8),
      },

      slideImage: {
        width: '100%',
        height: verticalScale(220),
        alignSelf: 'center',
        marginTop: verticalScale(4),
      },

      content: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingHorizontal: scale(4),
        marginTop: verticalScale(64),
        flexShrink: 0,
      },

      heading: {
        width: '100%',
        fontFamily: fonts.Bold,
        fontSize: moderateScale(28),
        color: palette.text,
        textAlign: 'center',
        lineHeight: headingLineHeight,
        marginBottom: verticalScale(10),
        includeFontPadding: true,
        flexShrink: 0,
      },

      description: {
        width: '100%',
        fontFamily: fonts.Regular,
        fontSize: moderateScale(14),
        color: palette.textSecondary,
        textAlign: 'center',
        lineHeight: descriptionLineHeight,
        includeFontPadding: true,
        flexShrink: 0,
      },

      footer: {
        paddingHorizontal: scale(24),
        paddingTop: verticalScale(4),
        paddingBottom: verticalScale(12),
      },

      pagination: {
        flexDirection: isRTL
          ? 'row-reverse'
          : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(14),
        gap: scale(8),
      },

      dot: {
        width: scale(8),
        height: scale(8),
        borderRadius: scale(4),
        backgroundColor: palette.secondary,
        opacity: 0.65,
      },

      activeDot: {
        width: scale(22),
        height: scale(8),
        borderRadius: scale(5),
        backgroundColor: isDarkLike
          ? palette.secondary
          : palette.primary,
        opacity: 1,
      },

      primaryButton: {
        width: '100%',
        height: verticalScale(46),
        minHeight: verticalScale(46),
        borderRadius: moderateScale(14),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(4),
      },

      languageContainer: {
        flex: 1,
        paddingHorizontal: scale(24),
        paddingTop: verticalScale(20),
        paddingBottom: verticalScale(8),
      },

      languageHeading: {
        fontFamily: fonts.Bold,
        fontSize: moderateScale(25),
        color: isDarkLike
          ? palette.secondary
          : palette.primary,
        textAlign: 'center',
        marginBottom: verticalScale(6),
        includeFontPadding: true,
      },

      languageSubtitle: {
        fontFamily: fonts.Regular,
        fontSize: moderateScale(14),
        color: palette.textSecondary,
        textAlign: 'center',
        lineHeight: moderateScale(23),
        marginBottom: verticalScale(16),
        includeFontPadding: true,
      },

      languageList: {
        flex: 1,
        minHeight: 0,
      },

      languageItem: {
        minHeight: languageRowHeight,
        marginBottom: verticalScale(10),
        flexDirection: isRTL
          ? 'row-reverse'
          : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor:
          palette.gray200 ?? palette.secondary,
        borderRadius: moderateScale(14),
        paddingHorizontal: scale(18),
      },

      languageItemDisabled: {
        opacity: 0.65,
      },

      selectedLanguage: {
        borderColor: selectedItemBorder,
        borderWidth: 1.8,
        backgroundColor: selectedItemBg,
      },

      languageName: {
        flex: 1,
        fontFamily: fonts.Medium,
        fontSize: moderateScale(16),
        color: palette.text,
        includeFontPadding: true,
      },

      selectedLanguageName: {
        color: selectedTextColor,
        fontFamily: fonts.SemiBold,
      },

      radio: {
        width: radioSize,
        height: radioSize,
        minWidth: radioSize,
        minHeight: radioSize,
        borderRadius: radioSize / 2,
        borderWidth: 1.5,
        borderColor: palette.secondary,
        backgroundColor: palette.white,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      },

      radioSelected: {
        backgroundColor: isDarkLike
          ? palette.secondary
          : palette.primary,
        borderColor: palette.secondary,
        borderWidth: 2,
      },

      checkMark: {
        width: moderateScale(12),
        height: moderateScale(10),
        alignItems: 'center',
        justifyContent: 'center',
      },

      checkShort: {
        position: 'absolute',
        width: moderateScale(4),
        height: moderateScale(2),
        backgroundColor: palette.white,
        borderRadius: 2,
        left: moderateScale(1),
        top: moderateScale(5),
        transform: [{ rotate: '45deg' }],
      },

      checkLong: {
        position: 'absolute',
        width: moderateScale(8),
        height: moderateScale(2),
        backgroundColor: palette.white,
        borderRadius: 2,
        left: moderateScale(4),
        top: moderateScale(4),
        transform: [{ rotate: '-50deg' }],
      },

      languageFooter: {
        paddingTop: verticalScale(18),
        paddingBottom: verticalScale(8),
      },
    });
  }, [
    isRTL,
    theme,
    baseLang,
    width,
  ]);
};

export default useOnboardingStyles;
