import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import {
  moderateScale,
  scale,
  verticalScale,
} from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';

const useOnboardingStyles = (
  isRTL: boolean,
  theme: ThemeType = 'lightPurple',
  language: string = 'hi',
) => {
  const { width } = useWindowDimensions();

  return useMemo(() => {
    const activeTheme: ThemeType =
      theme && theme in Colors ? theme : 'lightPurple';
    const palette: AppColors = Colors[activeTheme] ?? Colors.lightPurple;
    const isDarkLike = activeTheme === 'dark' || activeTheme === 'purple';
    const baseLang = (language || 'hi').split('-')[0].toLowerCase();

    const radioSize = moderateScale(24);
    const languageRowHeight = verticalScale(52);

    type FontWeight = 'Regular' | 'Medium' | 'SemiBold' | 'Bold';

    const getFont = (weight: FontWeight): string => {
      switch (baseLang) {
        case 'hi':
        case 'mr':
          return {
            Regular: FontFamily.NotoSansDevanagariRegular,
            Medium: FontFamily.NotoSansDevanagariMedium,
            SemiBold: FontFamily.NotoSansDevanagariSemiBold,
            Bold: FontFamily.NotoSansDevanagariBold,
          }[weight];

        case 'bn':
          return {
            Regular: FontFamily.NotoSansBengaliRegular,
            Medium: FontFamily.NotoSansBengaliMedium,
            SemiBold: FontFamily.NotoSansBengaliSemiBold,
            Bold: FontFamily.NotoSansBengaliBold,
          }[weight];

        case 'ta':
          return {
            Regular: FontFamily.NotoSansTamilRegular,
            Medium: FontFamily.NotoSansTamilMedium,
            SemiBold: FontFamily.NotoSansTamilSemiBold,
            Bold: FontFamily.NotoSansTamilBold,
          }[weight];

        case 'gu':
          return {
            Regular: FontFamily.NotoSansGujaratiRegular,
            Medium: FontFamily.NotoSansGujaratiMedium,
            SemiBold: FontFamily.NotoSansGujaratiSemiBold,
            Bold: FontFamily.NotoSansGujaratiBold,
          }[weight];

        case 'en':
        default:
          return {
            Regular: FontFamily.InterRegular,
            Medium: FontFamily.InterMedium,
            SemiBold: FontFamily.InterSemiBold,
            Bold: FontFamily.InterBold,
          }[weight];
      }
    };

    const regularFont = getFont('Regular');
    const mediumFont = getFont('Medium');
    const semiBoldFont = getFont('SemiBold');
    const boldFont = getFont('Bold');

    const isIndicLanguage = ['hi', 'mr', 'gu', 'bn'].includes(baseLang);
    const isTamil = baseLang === 'ta';

    const headingFontSize = moderateScale(28);

    const headingLineHeight = moderateScale(
      isIndicLanguage ? 42 : isTamil ? 38 : 36,
    );

    const descriptionLineHeight = moderateScale(
      isIndicLanguage ? 28 : isTamil ? 26 : 24,
    );

    const selectedItemBg =
      activeTheme === 'purple'
        ? palette.darkPurpleElevated
        : activeTheme === 'dark'
          ? palette.charcoalDark
          : palette.accent;

    const selectedItemBorder = isDarkLike ? palette.secondary : palette.primary;
    const selectedTextColor = isDarkLike ? palette.white : palette.text;

    return StyleSheet.create({
      // Main Container
      container: {
        flex: 1,
        backgroundColor: palette.background,
      },

      // Onboarding Slide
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
        resizeMode: 'contain',
      },

      content: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingHorizontal: scale(4),
        marginTop: verticalScale(80),
        flexShrink: 0,
      },

      heading: {
        width: '100%',
        fontFamily: boldFont,
        fontSize: headingFontSize,
        color: palette.text,
        textAlign: 'center',
        lineHeight: headingLineHeight,
        marginBottom: verticalScale(10),
        includeFontPadding: true,
        flexShrink: 0,
      },

      description: {
        width: '100%',
        fontFamily: regularFont,
        fontSize: moderateScale(14),
        color: palette.textSecondary,
        textAlign: 'center',
        lineHeight: descriptionLineHeight,
        includeFontPadding: true,
        flexShrink: 0,
      },

      // Footer
      footer: {
        paddingHorizontal: scale(24),
        paddingTop: verticalScale(4),
        paddingBottom: verticalScale(12),
      },

      // Pagination
      pagination: {
        flexDirection: isRTL ? 'row-reverse' : 'row',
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
        backgroundColor: isDarkLike ? palette.secondary : palette.primary,
        opacity: 1,
      },

      // Primary Button
      primaryButton: {
        width: '100%',
        height: verticalScale(46),
        minHeight: verticalScale(46),
        borderRadius: moderateScale(14),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(4),
      },

      buttonText: {
        fontFamily: semiBoldFont,
        color: palette.white,
        fontSize: moderateScale(16),
      },

      // Language Selection
      languageContainer: {
        flex: 1,
        paddingHorizontal: scale(24),
        paddingTop: verticalScale(20),
        paddingBottom: verticalScale(8),
      },

      languageHeading: {
        fontFamily: boldFont,
        fontSize: moderateScale(25),
        color: isDarkLike ? palette.secondary : palette.primary,
        textAlign: 'center',
        marginBottom: verticalScale(6),
        includeFontPadding: true,
      },

      languageSubtitle: {
        fontFamily: regularFont,
        fontSize: moderateScale(14),
        color: palette.textSecondary,
        textAlign: 'center',
        lineHeight: moderateScale(23),
        marginBottom: verticalScale(16),
        includeFontPadding: true,
      },

      // Language List
      languageList: {
        flex: 1,
        minHeight: 0,
      },

      languageListContent: {
        paddingBottom: verticalScale(8),
        gap: verticalScale(10),
      },

      languageItem: {
        minHeight: languageRowHeight,
        marginBottom: verticalScale(10),
        flexDirection: isRTL ? 'row-reverse' : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.gray200 ?? palette.secondary,
        borderRadius: moderateScale(14),
        paddingHorizontal: scale(18),
      },

      selectedLanguage: {
        borderColor: selectedItemBorder,
        borderWidth: 1.8,
        backgroundColor: selectedItemBg,
      },

      languageName: {
        flex: 1,
        fontFamily: mediumFont,
        fontSize: moderateScale(16),
        color: palette.text,
        includeFontPadding: true,
      },

      selectedLanguageName: {
        color: selectedTextColor,
        fontFamily: semiBoldFont,
      },

      // Checkbox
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
        backgroundColor: isDarkLike ? palette.secondary : palette.primary,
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

      // Language Footer
      languageFooter: {
        paddingTop: verticalScale(18),
        paddingBottom: verticalScale(8),
      },
    });
  }, [isRTL, theme, language, width]);
};

export default useOnboardingStyles;