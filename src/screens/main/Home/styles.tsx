import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import { scale, moderateScale, verticalScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

const useHomeStyles = (language: string, theme: ThemeType = 'light') => {
  return useMemo(() => {
    const palette = Colors[theme] ?? Colors.light;
    const baseLang = (language || 'hi').split('-')[0];
    const isIndic = INDIC_LANGUAGES.includes(baseLang);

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

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.white,
      },

      scrollView: {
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
        paddingTop: verticalScale(8),
        paddingBottom: verticalScale(20),
      },

      welcomeText: {
        fontFamily: mediumFont,
        fontSize: moderateScale(17),
        color: palette.primary,
      },

      dateRow: {
        paddingTop: verticalScale(2),
        paddingBottom: verticalScale(6),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      },

      dateText: {
        fontFamily: mediumFont,
        fontSize: moderateScale(isIndic ? 13.5 : 13),
        color: palette.gray600,
        letterSpacing: isIndic ? 0 : 0.2,
        lineHeight: moderateScale(isIndic ? 19 : 17),
        marginBottom: verticalScale(6),
      },

      quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'stretch',
        marginTop: verticalScale(10),
        rowGap: verticalScale(8),
      },

      /* Row 1: 3 equal cards */
      quickActionCard: {
        width: '31.8%',
        backgroundColor: palette.gray50,
        borderWidth: 1.1,
        borderColor: palette.secondary,
        borderRadius: moderateScale(12),
        paddingVertical: verticalScale(9),
        paddingHorizontal: scale(6),
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: palette.charcoalDark,
        shadowOffset: { width: 0, height: 1.5 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1.5,
      },

      /* Row 2: last 2 cards in 1 row with equal width */
      quickActionCardBottomPair: {
        width: '48.8%',
        paddingVertical: verticalScale(10),
        paddingHorizontal: scale(10),
      },

      quickActionIconBox: {
        width: moderateScale(34),
        height: moderateScale(34),
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(4),
      },

      quickActionLabel: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 12 : 11.5),
        lineHeight: moderateScale(isIndic ? 17 : 16),
        color: palette.charcoalDark,
        textAlign: 'center',
      },

      summaryCard: {
        marginTop: verticalScale(10),
        backgroundColor: palette.gray50,
        borderWidth: 1.1,
        borderColor: palette.secondary,
        borderRadius: moderateScale(14),
        paddingVertical: verticalScale(10),
        paddingHorizontal: scale(12),
        shadowColor: palette.charcoalDark,
        shadowOffset: { width: 0, height: 1.5 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1.5,
      },

      summaryTitle: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 13.5 : 12.5),
        lineHeight: moderateScale(isIndic ? 19 : 17),
        color: palette.charcoalDark,
        marginBottom: verticalScale(8),
      },

      summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      },

      summaryItem: {
        flex: 1,
        alignItems: 'center',
      },

      summaryValue: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(16),
        lineHeight: moderateScale(20),
        color: palette.headerBadgeIcon,
      },

      summaryLabel: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 12 : 11.5),
        lineHeight: moderateScale(isIndic ? 16 : 15),
        color: palette.gray600,
        marginTop: verticalScale(1),
      },

      summaryDivider: {
        width: 1,
        height: verticalScale(24),
        backgroundColor: palette.secondary,
      },

      bodyText: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 13.5 : 12.5),
        lineHeight: moderateScale(isIndic ? 19 : 17),
        color: palette.textSecondary,
      },
    });
  }, [language, theme]);
};

export default useHomeStyles;