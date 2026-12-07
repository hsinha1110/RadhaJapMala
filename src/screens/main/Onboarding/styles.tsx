
import{ useMemo } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import { Colors, ThemeType } from '@/styles/colors';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';
const { width } = Dimensions.get('window');

const useOnboardingStyles = (
  isRTL: boolean,
  theme: ThemeType,
  language: string,
) => {
  return useMemo(() => {
    const palette = Colors[theme];
    const isDark = theme === 'dark';
    const circleSize = scale(190);
    const glowSize = scale(146);
    const radioSize = scale(24);
    type FontWeight = 'Regular' | 'Medium' | 'SemiBold' | 'Bold';

    const getFont = (weight: FontWeight): string => {
      switch (language) {
        case 'hi':
        case 'mr':
          return {
            Regular: FontFamily.NotoSansDevanagariRegular,
            Medium: FontFamily.NotoSansDevanagariMedium,
            SemiBold: FontFamily.NotoSansDevanagariSemiBold,
            Bold: FontFamily.NotoSansDevanagariBold,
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

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.background,
      },

      // Onboarding Slides
      slide: {
        width,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: scale(28),
        paddingTop: verticalScale(44),
        paddingBottom: verticalScale(24),
      },

      topDecoration: {
        width: circleSize,
        height: circleSize,
        borderRadius: circleSize / 2,
        backgroundColor: isDark ? palette.gray700 : palette.accent,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: verticalScale(12),
        borderWidth: 1,
        borderColor: isDark ? palette.gray600 : palette.gray200,
      },

      glowCircle: {
        position: 'absolute',
        width: glowSize,
        height: glowSize,
        borderRadius: glowSize / 2,
        backgroundColor: isDark ? palette.gray600 : palette.gray50,
        opacity: 0.85,
      },

      slideEmoji: {
        fontSize: moderateScale(64),
      },

      content: {
        alignItems: 'center',
        paddingHorizontal: scale(8),
      },

      heading: {
        fontFamily: boldFont,
        fontSize: moderateScale(28),
        color: palette.text,
        textAlign: 'center',
        lineHeight: moderateScale(40),
        marginBottom: verticalScale(12),
      },

      description: {
        fontFamily: regularFont,
        fontSize: moderateScale(15),
        color: palette.textSecondary,
        textAlign: 'center',
        lineHeight: moderateScale(25),
      },

      bottomDecoration: {
        flexDirection: isRTL ? 'row-reverse' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: scale(18),
        marginBottom: verticalScale(8),
      },

      decorLeaf: {
        fontSize: moderateScale(16),
        color: palette.secondary,
      },

      decorFlower: {
        fontSize: moderateScale(22),
        color: palette.secondary,
      },

      // Footer & Pagination
      footer: {
        paddingHorizontal: scale(24),
        paddingBottom: verticalScale(24),
        paddingTop: verticalScale(8),
      },

      pagination: {
        flexDirection: isRTL ? 'row-reverse' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(20),
        gap: scale(8),
      },

      dot: {
        width: scale(8),
        height: scale(8),
        borderRadius: scale(4),
        backgroundColor: isDark ? palette.gray600 : palette.gray300,
      },

      activeDot: {
        width: scale(22),
        borderRadius: scale(4),
        backgroundColor: palette.primary,
      },

      // Primary Button
      primaryButton: {
        width: '100%',
        height: verticalScale(45),
        minHeight:verticalScale(45),
        borderRadius: moderateScale(14),
        backgroundColor: palette.buttonPrimary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(14),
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
        paddingTop: verticalScale(28),
        paddingBottom: verticalScale(8),
        justifyContent: 'space-between',
      },

      languageHeading: {
        fontFamily: boldFont,
        fontSize: moderateScale(26),
        color: palette.text,
        textAlign: 'center',
        marginBottom: verticalScale(6),
      },

      languageSubtitle: {
        fontFamily: regularFont,
        fontSize: moderateScale(14),
        color: palette.textSecondary,
        textAlign: 'center',
        marginBottom: verticalScale(20),
      },

      languageList: {
        flex: 1,
        gap: verticalScale(12),
      },

      languageItem: {
        flexDirection: isRTL ? 'row-reverse' : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.inputBorder,
        borderRadius: moderateScale(14),
        paddingHorizontal: scale(18),
        paddingVertical: verticalScale(10),
      },

      selectedLanguage: {
        borderColor: palette.primary,
        borderWidth: 1.5,
        backgroundColor: isDark ? palette.gray700 : palette.gray50,
      },

      languageName: {
        fontFamily: mediumFont,
        fontSize: moderateScale(16),
        color: palette.text,
      },

      radio: {
        width: radioSize,
        height: radioSize,
        borderRadius: radioSize / 2,
        borderWidth: 1.5,
        borderColor: isDark ? palette.gray500 : palette.gray300,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: palette.transparent,
      },

      radioSelected: {
        backgroundColor: palette.primary,
        borderColor: palette.primary,
      },

      check: {
        fontFamily: boldFont,
        color: palette.white,
        fontSize: moderateScale(13),
      },

      languageFooter: {
        paddingTop: verticalScale(20),
      },
    });
  }, [isRTL, theme, language]);
};

export default useOnboardingStyles;
