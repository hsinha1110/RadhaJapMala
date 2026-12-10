import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';

type ResolvedFontPair = {
  regular: string;
  bold: string;
};

const LANGUAGE_FONT_MAP: Record<string, ResolvedFontPair> = {
  en: {
    regular: FontFamily.InterRegular,
    bold: FontFamily.InterBold,
  },
  hi: {
    regular: FontFamily.NotoSansDevanagariRegular,
    bold: FontFamily.NotoSansDevanagariBold,
  },
  mr: {
    regular: FontFamily.NotoSansDevanagariRegular,
    bold: FontFamily.NotoSansDevanagariBold,
  },
  gu: {
    regular: FontFamily.NotoSansGujaratiRegular,
    bold: FontFamily.NotoSansGujaratiBold,
  },
  ta: {
    regular: FontFamily.NotoSansTamilRegular,
    bold: FontFamily.NotoSansTamilBold,
  },
  bn: {
    regular: FontFamily.NotoSansBengaliRegular,
    bold: FontFamily.NotoSansBengaliBold,
  },
};

const useJapCounterStyles = (palette: AppColors, language: string) => {
  return useMemo(() => {
    const langKey = language.split('-')[0] ?? 'hi';
    const fonts = LANGUAGE_FONT_MAP[langKey] ?? LANGUAGE_FONT_MAP.hi;

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.white,
      },
      content: {
        flex: 1,
        paddingHorizontal: scale(18),
        paddingTop: verticalScale(10),
        paddingBottom: verticalScale(18),
        justifyContent: 'space-between',
      },
      segmentedTrack: {
        flexDirection: 'row',
        backgroundColor: palette.cardBg,
        borderRadius: scale(12),
        borderWidth: 1,
        borderColor: palette.cardBorder,
        padding: scale(4),
      },
      segmentButton: {
        flex: 1,
        paddingVertical: verticalScale(8),
        borderRadius: scale(9),
        alignItems: 'center',
        justifyContent: 'center',
      },
      segmentButtonActive: {
        backgroundColor: palette.purple,
      },
      segmentText: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(13),
        color: palette.textSecondary,
      },
      segmentTextActive: {
        color: palette.headerTitleText,
      },
      counterStage: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: scale(10),
      },
      stepButton: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        backgroundColor: palette.cardBg,
        borderWidth: 1,
        borderColor: palette.cardBorder,
        alignItems: 'center',
        justifyContent: 'center',
      },
      ringWrapper: {
        width: scale(244),
        height: scale(244),
        alignItems: 'center',
        justifyContent: 'center',
      },
      ringCenterOverlay: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
      },
      countValue: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(40),
        color: palette.purple,
        lineHeight: moderateScale(46),
      },
      targetValue: {
        fontFamily: fonts.regular,
        fontSize: moderateScale(14),
        color: palette.textSecondary,
        marginTop: verticalScale(2),
      },
      mantraTitle: {
        textAlign: 'center',
        fontFamily: fonts.bold,
        fontSize: moderateScale(18),
        color: palette.textPrimary,
      },
      statsCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.cardBg,
        borderRadius: scale(16),
        borderWidth: 1,
        borderColor: palette.cardBorder,
        paddingVertical: verticalScale(12),
        paddingHorizontal: scale(8),
      },
      statColumn: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
      },
      statNumber: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(18),
        color: palette.goldWaveStart,
      },
      statLabel: {
        fontFamily: fonts.regular,
        fontSize: moderateScale(11),
        color: palette.textSecondary,
        marginTop: verticalScale(2),
      },
      statDivider: {
        width: 1,
        height: verticalScale(28),
        backgroundColor: palette.cardBorder,
      },
      resetButton: {
        backgroundColor: palette.purple,
        borderRadius: scale(14),
        paddingVertical: verticalScale(13),
        alignItems: 'center',
        justifyContent: 'center',
      },
      resetButtonText: {
        fontFamily: fonts.bold,
        fontSize: moderateScale(15),
        color: palette.headerTitleText,
      },
    });
  }, [palette, language]);
};

export default useJapCounterStyles;