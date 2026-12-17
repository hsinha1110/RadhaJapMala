import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors, Colors, commonColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'ta' | 'gu' | 'mr';

const INDIC_LANGUAGES: SupportedLanguage[] = ['hi', 'mr', 'gu', 'ta', 'bn'];

export const normalizeLanguage = (lng?: string): SupportedLanguage => {
  const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
  if (['hi', 'en', 'bn', 'ta', 'gu', 'mr'].includes(base)) {
    return base as SupportedLanguage;
  }
  return 'hi';
};

const resolveRegularFont = (baseLang: SupportedLanguage): string => {
  switch (baseLang) {
    case 'hi':
    case 'mr':
      return (
        FontFamily.NotoSansDevanagariRegular ||
        FontFamily.InterRegular ||
        'System'
      );
    case 'ta':
      return FontFamily.NotoSansTamilRegular || FontFamily.InterRegular || 'System';
    case 'gu':
      return (
        FontFamily.NotoSansGujaratiRegular ||
        FontFamily.InterRegular ||
        'System'
      );
    case 'bn':
      return (
        FontFamily.NotoSansBengaliRegular ||
        FontFamily.InterRegular ||
        'System'
      );
    case 'en':
    default:
      return FontFamily.InterRegular || 'System';
  }
};

const resolveSemiBoldFont = (baseLang: SupportedLanguage): string => {
  switch (baseLang) {
    case 'hi':
    case 'mr':
      return (
        FontFamily.NotoSansDevanagariSemiBold ||
        FontFamily.InterSemiBold ||
        'System'
      );
    case 'ta':
      return (
        FontFamily.NotoSansTamilSemiBold ||
        FontFamily.InterSemiBold ||
        'System'
      );
    case 'gu':
      return (
        FontFamily.NotoSansGujaratiSemiBold ||
        FontFamily.InterSemiBold ||
        'System'
      );
    case 'bn':
      return (
        FontFamily.NotoSansBengaliSemiBold ||
        FontFamily.InterSemiBold ||
        'System'
      );
    case 'en':
    default:
      return FontFamily.InterSemiBold || 'System';
  }
};

export const useExitDialogStyles = (
  language: string,
  palette: AppColors = Colors.light,
  isRTL = false,
) => {
  const baseLang = normalizeLanguage(language);

  return useMemo(() => {
    const isIndic = INDIC_LANGUAGES.includes(baseLang);

    const regularFont = resolveRegularFont(baseLang);
    const semiBoldFont = resolveSemiBoldFont(baseLang);

    return StyleSheet.create({
      backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.52)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: scale(20),
      },
      card: {
        width: '100%',
        maxWidth: moderateScale(360),
        backgroundColor: palette.surface ?? palette.white,
        borderColor: palette.cardBorder ?? commonColors.secondary,
        borderRadius: moderateScale(20),
        borderWidth: 1.2,
        paddingHorizontal: scale(20),
        paddingTop: verticalScale(20),
        paddingBottom: verticalScale(18),
        elevation: 8,
        shadowColor: commonColors.black ?? '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
      },
      title: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 18 : 17),
        lineHeight: moderateScale(isIndic ? 26 : 23),
        color: palette.charcoalDark ?? commonColors.textPrimary,
        textAlign: 'center',
        marginBottom: verticalScale(8),
        includeFontPadding: false,
      },
      message: {
        fontFamily: regularFont,
        fontSize: moderateScale(isIndic ? 14.5 : 14),
        lineHeight: moderateScale(isIndic ? 22 : 20),
        color: palette.textSecondary ?? palette.gray600,
        textAlign: 'center',
        marginBottom: verticalScale(20),
        includeFontPadding: false,
      },
      actionsRow: {
        flexDirection: isRTL ? 'row-reverse' : 'row',
        alignItems: 'center',
        gap: scale(12),
      },
      secondaryBtnWrap: {
        flex: 1,
        minHeight: verticalScale(48),
        borderRadius: moderateScale(14),
        borderWidth: 1.2,
        borderColor: palette.cardBorder ?? commonColors.secondary,
        backgroundColor: palette.surface ?? palette.gray50,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: scale(10),
      },
      secondaryBtnText: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 15.5 : 15),
        lineHeight: moderateScale(isIndic ? 22 : 20),
        color: palette.charcoalDark ?? commonColors.textPrimary,
        textAlign: 'center',
        includeFontPadding: false,
      },
      primaryBtnWrap: {
        flex: 1,
        minHeight: verticalScale(48),
        borderRadius: moderateScale(14),
        overflow: 'hidden',
      },
      gradientBtn: {
        flex: 1,
        minHeight: verticalScale(48),
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: scale(10),
      },
      primaryBtnText: {
        fontFamily: semiBoldFont,
        fontSize: moderateScale(isIndic ? 15.5 : 15),
        lineHeight: moderateScale(isIndic ? 22 : 20),
        color: commonColors.white,
        textAlign: 'center',
        includeFontPadding: false,
      },
      pressed: {
        opacity: 0.85,
        transform: [{ scale: 0.985 }],
      },
    });
  }, [baseLang, palette, isRTL]);
};

export default useExitDialogStyles;