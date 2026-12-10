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
        paddingBottom: verticalScale(24),
      },

      welcomeText: {
        fontFamily: mediumFont,
        fontSize: moderateScale(18),
        color: palette.primary,
      },

      dateRow: {
        paddingTop: moderateScale(12),
        paddingBottom: moderateScale(6),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      },

      dateText: {
        fontFamily: mediumFont,
        fontSize: moderateScale(isIndic ? 15 : 14),
        color: palette.charcoalDark,
        letterSpacing: isIndic ? 0 : 0.2,
        lineHeight: moderateScale(isIndic ? 22 : 20),
      },

      quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: verticalScale(14),
        rowGap: moderateScale(10),
        columnGap: moderateScale(8),
      },

      quickActionCard: {
        width: '31.5%',
        backgroundColor: palette.gray50,
        borderWidth: 1.2,
        borderColor: palette.secondary,
        borderRadius: moderateScale(14),
        paddingVertical: verticalScale(14),
        paddingHorizontal: scale(6),
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: palette.charcoalDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 5,
        elevation: 2,
      },

      quickActionCardFull: {
        width: '100%',
        flexDirection: 'row',
        paddingVertical: verticalScale(13),
        paddingHorizontal: scale(16),
        justifyContent: 'center',
        alignItems: 'center',
      },

      quickActionIconBox: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(5),
      },

      quickActionIconBoxFull: {
        marginBottom: 0,
        marginRight: scale(8),
      },

      quickActionLabel: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 13 : 12.5),
        lineHeight: moderateScale(isIndic ? 18 : 17),
        color: palette.charcoalDark,
        textAlign: 'center',
      },

      quickActionLabelFull: {
        fontSize: moderateScale(isIndic ? 14 : 13.5),
        lineHeight: moderateScale(isIndic ? 20 : 19),
      },

      summaryCard: {
        marginTop: verticalScale(14),
        backgroundColor: palette.gray50,
        borderWidth: 1.2,
        borderColor: palette.secondary,
        borderRadius: moderateScale(16),
        paddingVertical: verticalScale(14),
        paddingHorizontal: scale(14),
        shadowColor: palette.charcoalDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
      },

      summaryTitle: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 14 : 13),
        lineHeight: moderateScale(isIndic ? 20 : 18),
        color: palette.charcoalDark,
        marginBottom: verticalScale(10),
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
        fontSize: moderateScale(17),
        lineHeight: moderateScale(22),
        color: palette.headerBadgeIcon,
      },

      summaryLabel: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 12.5 : 12),
        lineHeight: moderateScale(isIndic ? 17 : 16),
        color: palette.gray600,
        marginTop: verticalScale(2),
      },

      summaryDivider: {
        width: 1,
        height: verticalScale(28),
        backgroundColor: palette.secondary,
      },

      bodyText: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 14 : 13),
        lineHeight: moderateScale(isIndic ? 20 : 18),
        color: palette.textSecondary,
      },
    });
  }, [language, theme]);
};

export default useHomeStyles;