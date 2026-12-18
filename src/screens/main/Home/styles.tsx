
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import {
  scale,
  moderateScale,
  verticalScale,
} from '@/styles/scaling';

import FontFamily from '@/styles/fontFamily';

const INDIC_LANGUAGES = new Set([
  'hi',
  'mr',
  'gu',
  'ta',
  'bn',
]);

type HomeFontSet = {
  regular: string;
  medium: string;
  semiBold: string;
};

const FONT_MAP: Record<string, HomeFontSet> = {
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

// Precomputed dimensions
const PAD_H_16 = scale(16);
const PAD_H_10 = scale(10);
const PAD_H_6 = scale(6);

const PAD_T_8 = verticalScale(8);
const PAD_B_20 = verticalScale(20);

const PAD_V_9 = verticalScale(9);
const PAD_V_10 = verticalScale(10);

const GAP_8 = verticalScale(8);
const GAP_6 = verticalScale(6);
const GAP_4 = verticalScale(4);

const MT_10 = verticalScale(10);

const RADIUS_12 = moderateScale(12);
const ICON_BOX_34 = moderateScale(34);

const DATE_SIZE_INDIC = moderateScale(13.5);
const DATE_SIZE_EN = moderateScale(13);

const DATE_LH_INDIC = moderateScale(19);
const DATE_LH_EN = moderateScale(17);

const LABEL_SIZE_INDIC = moderateScale(12);
const LABEL_SIZE_EN = moderateScale(11.5);

const LABEL_LH_INDIC = moderateScale(17);
const LABEL_LH_EN = moderateScale(16);

const useHomeStyles = (
  language: string,
  theme: ThemeType = 'light',
) => {
  const baseLang = (language || 'hi')
    .split(/[-_]/)[0]
    .toLowerCase();

  return useMemo(() => {
    const palette = Colors[theme] ?? Colors.light;

    const isIndic = INDIC_LANGUAGES.has(baseLang);

    const fonts = FONT_MAP[baseLang] ?? FONT_MAP.en;

    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: palette.white,
      },

      scrollView: {
        flex: 1,
        backgroundColor: palette.white,
      },

      scrollContent: {
        flexGrow: 1,
        paddingHorizontal: PAD_H_16,
        paddingTop: PAD_T_8,
        paddingBottom: PAD_B_20,
      },

      dateText: {
        fontFamily: fonts.medium,
        fontSize: isIndic
          ? DATE_SIZE_INDIC
          : DATE_SIZE_EN,
        color: palette.gray600,
        letterSpacing: isIndic ? 0 : 0.2,
        lineHeight: isIndic
          ? DATE_LH_INDIC
          : DATE_LH_EN,
        marginBottom: GAP_6,
      },

      quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'stretch',
        marginTop: MT_10,
        rowGap: GAP_8,
      },

      quickActionCard: {
        width: '31.8%',
        backgroundColor: palette.gray50,
        borderWidth: 1.1,
        borderColor: palette.secondary,
        borderRadius: RADIUS_12,
        paddingVertical: PAD_V_9,
        paddingHorizontal: PAD_H_6,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: palette.charcoalDark,
        shadowOffset: {
          width: 0,
          height: 1.5,
        },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1.5,
      },

      quickActionCardBottomPair: {
        width: '48.8%',
        paddingVertical: PAD_V_10,
        paddingHorizontal: PAD_H_10,
      },

      quickActionIconBox: {
        width: ICON_BOX_34,
        height: ICON_BOX_34,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: GAP_4,
      },

      quickActionLabel: {
        fontFamily: fonts.semiBold,
        fontSize: isIndic
          ? LABEL_SIZE_INDIC
          : LABEL_SIZE_EN,
        lineHeight: isIndic
          ? LABEL_LH_INDIC
          : LABEL_LH_EN,
        color: palette.charcoalDark,
        textAlign: 'center',
      },
    });
  }, [baseLang, theme]);
};

export default useHomeStyles;
