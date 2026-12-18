import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { scale, moderateScale, verticalScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';

const INDIC_LANGUAGES = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);
const MAX_CACHE_ENTRIES = 24;

type FontWeight = 'regular' | 'medium' | 'semiBold';

const FONT_MAP: Record<string, Record<FontWeight, string>> = {
  hi: {
    regular: FontFamily.NotoSansDevanagariRegular,
    medium: FontFamily.NotoSansDevanagariMedium,
    semiBold: FontFamily.NotoSansDevanagariSemiBold,
  },
  mr: {
    regular: FontFamily.NotoSansDevanagariRegular,
    medium: FontFamily.NotoSansDevanagariMedium,
    semiBold: FontFamily.NotoSansDevanagariSemiBold,
  },
  ta: {
    regular: FontFamily.NotoSansTamilRegular,
    medium: FontFamily.NotoSansTamilMedium,
    semiBold: FontFamily.NotoSansTamilSemiBold,
  },
  gu: {
    regular: FontFamily.NotoSansGujaratiRegular,
    medium: FontFamily.NotoSansGujaratiMedium,
    semiBold: FontFamily.NotoSansGujaratiSemiBold,
  },
  bn: {
    regular: FontFamily.NotoSansBengaliRegular,
    medium: FontFamily.NotoSansBengaliMedium,
    semiBold: FontFamily.NotoSansBengaliSemiBold,
  },
  en: {
    regular: FontFamily.InterRegular,
    medium: FontFamily.InterMedium,
    semiBold: FontFamily.InterSemiBold,
  },
};

type MantraStyles = ReturnType<typeof createStyles>;
const STYLE_CACHE = new Map<string, MantraStyles>();

const createStyles = (palette: AppColors, baseLang: string) => {
  const isIndic = INDIC_LANGUAGES.has(baseLang);
  const {
    regular: regularFont,
    medium: mediumFont,
    semiBold: semiBoldFont,
  } = FONT_MAP[baseLang] ?? FONT_MAP.en;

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
};

const getCachedStyles = (
  theme: ThemeType,
  baseLang: string,
): MantraStyles => {
  const cacheKey = `${theme}:${baseLang}`;
  const cached = STYLE_CACHE.get(cacheKey);
  if (cached) {
    STYLE_CACHE.delete(cacheKey);
    STYLE_CACHE.set(cacheKey, cached);
    return cached;
  }

  const palette: AppColors = Colors[theme] ?? Colors.light;
  const created = createStyles(palette, baseLang);
  if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = STYLE_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      STYLE_CACHE.delete(oldestKey);
    }
  }
  STYLE_CACHE.set(cacheKey, created);
  return created;
};

const useMantraStyles = (lang?: string, theme: ThemeType = 'light') => {
  const baseLang = (lang || 'hi').split(/[-_]/)[0].toLowerCase();
  return useMemo(() => getCachedStyles(theme, baseLang), [theme, baseLang]);
};

export default useMantraStyles;