import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { scale, moderateScale, verticalScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

const useMantraStyles = (language: string, theme: ThemeType = 'light') => {
  const palette: AppColors = Colors[theme] ?? Colors.light;
  const baseLang = (language || 'hi').split('-')[0].toLowerCase();
  const isIndic = INDIC_LANGUAGES.includes(baseLang);

  const fonts = useMemo(() => {
    const regularFont = (() => {
      switch (baseLang) {
        case 'hi':
        case 'mr':
          return FontFamily.NotoSansDevanagariRegular;
        case 'ta':
          return FontFamily.NotoSansTamilRegular;
        case 'gu':
          return FontFamily.NotoSansGujaratiRegular;
        case 'bn':
          return FontFamily.NotoSansBengaliRegular;
        case 'en':
        default:
          return FontFamily.InterRegular;
      }
    })();

    const mediumFont = (() => {
      switch (baseLang) {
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
    })();

    const semiBoldFont = (() => {
      switch (baseLang) {
        case 'hi':
        case 'mr':
          return FontFamily.NotoSansDevanagariSemiBold;
        case 'ta':
          return FontFamily.NotoSansTamilSemiBold;
        case 'gu':
          return FontFamily.NotoSansGujaratiSemiBold;
        case 'bn':
          return FontFamily.NotoSansBengaliSemiBold;
        case 'en':
        default:
          return FontFamily.InterSemiBold;
      }
    })();

    return { regularFont, mediumFont, semiBoldFont };
  }, [baseLang]);

  const styles = useMemo(() => {
    const { regularFont, mediumFont, semiBoldFont } = fonts;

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

      scrollContent: {
        flexGrow: 1,
        paddingHorizontal: scale(16),
      },

      listContent: {
        padding: scale(16),
        paddingBottom: verticalScale(32),
      },

      formCard: {
        marginBottom: verticalScale(14),
      },

      input: {
        backgroundColor: palette.inputBackground,
        borderWidth: 1,
        borderColor: palette.inputBorder,
        borderRadius: moderateScale(12),
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(12),
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 15 : 14.5),
        lineHeight: moderateScale(isIndic ? 22 : 20),
        color: palette.inputText,
        marginBottom: verticalScale(12),
        includeFontPadding: false,
      },

      sectionLabel: {
        fontFamily: mediumFont,
        fontSize: moderateScale(isIndic ? 14 : 13.5),
        lineHeight: moderateScale(isIndic ? 21 : 19),
        color: palette.text,
        marginBottom: verticalScale(10),
        includeFontPadding: false,
      },

      colorRow: {
        flexDirection: 'row',
        gap: scale(14),
        marginBottom: verticalScale(16),
      },

      colorDot: {
        width: scale(38),
        height: scale(38),
        borderRadius: scale(19),
      },

      colorDotSelected: {
        borderWidth: 3,
        borderColor: palette.primary,
      },

      saveButton: {
        backgroundColor: palette.buttonPrimary,
        borderRadius: moderateScale(12),
        paddingVertical: verticalScale(14),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(20),
      },

      saveButtonText: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 16 : 15),
        lineHeight: moderateScale(isIndic ? 23 : 21),
        color: palette.white,
        includeFontPadding: false,
      },

      listTitle: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 16 : 15),
        lineHeight: moderateScale(isIndic ? 24 : 22),
        color: palette.text,
        marginVertical: verticalScale(10),
        includeFontPadding: false,
      },

      mantraCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: palette.cardBg,
        borderWidth: 1,
        borderColor: palette.cardBorder,
        borderRadius: moderateScale(14),
        padding: scale(12),
        marginBottom: verticalScale(10),
      },

      mantraCardActive: {
        borderColor: palette.primary,
        borderWidth: 1.5,
        backgroundColor: palette.surface,
      },

      mantraLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: scale(10),
      },

      mantraTextWrap: {
        flex: 1,
      },

      badgeCircle: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: scale(12),
      },

      badgeOm: {
        fontFamily: semiBoldFont,
        color: palette.textPrimary,
        fontSize: moderateScale(16),
        lineHeight: moderateScale(22),
        includeFontPadding: false,
      },

      mantraName: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 16 : 15),
        lineHeight: moderateScale(isIndic ? 23 : 21),
        color: palette.text,
        includeFontPadding: false,
      },

      mantraSub: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 12.5 : 12),
        lineHeight: moderateScale(isIndic ? 18 : 17),
        color: palette.textSecondary,
        marginTop: verticalScale(2),
        includeFontPadding: false,
      },

      selectPill: {
        fontFamily: semiBoldFont,
        color: palette.primary,
        fontSize: moderateScale(isIndic ? 13.5 : 13),
        lineHeight: moderateScale(18),
        includeFontPadding: false,
      },

      titleText: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 16 : 15),
        lineHeight: moderateScale(isIndic ? 24 : 22),
        color: palette.text,
        includeFontPadding: false,
      },

      subtitleText: {
        fontFamily: mediumFont,
        fontSize: moderateScale(isIndic ? 14 : 13.5),
        lineHeight: moderateScale(isIndic ? 21 : 19),
        color: palette.textSecondary,
        includeFontPadding: false,
      },

      bodyText: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 14 : 13),
        lineHeight: moderateScale(isIndic ? 21 : 19),
        color: palette.textSecondary,
        includeFontPadding: false,
      },
      saveButtonWrap: {
        width: '100%',
        marginTop: verticalScale(4),
      },
    });
  }, [fonts, palette, isIndic]);

  return styles;
};

export default useMantraStyles;