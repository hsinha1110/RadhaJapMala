  import { useMemo } from 'react';
  import { StyleSheet } from 'react-native';

  import { AppColors } from '@/styles/colors';
  import FontFamily from '@/styles/fontFamily';
  import {
    moderateScale,
    scale,
    verticalScale,
  } from '@/styles/scaling';

  const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

  export const MALA_RING_SIZE = scale(224);
  export const MALA_BEAD_SIZE = scale(14.5);
  export const GURU_BEAD_SIZE = scale(13);

  const STEP_BUTTON_SIZE = scale(38);
  const ACTION_BADGE_SIZE = scale(30);
  const INNER_DISC_SIZE = MALA_RING_SIZE - scale(36);

  const resolveFont = (baseLang: string): string => {
    const fallbackFont =
      FontFamily.InterSemiBold || FontFamily.InterRegular || 'System';

    switch (baseLang) {
      case 'hi':
      case 'mr':
        return FontFamily.NotoSansDevanagariSemiBold || fallbackFont;
      case 'ta':
        return FontFamily.NotoSansTamilSemiBold || fallbackFont;
      case 'gu':
        return FontFamily.NotoSansGujaratiSemiBold || fallbackFont;
      case 'bn':
        return FontFamily.NotoSansBengaliSemiBold || fallbackFont;
      case 'en':
      default:
        return fallbackFont;
    }
  };

  const useJapCounterStyles = (palette: AppColors, language: string) => {
    return useMemo(() => {
      const baseLang = (language || 'hi').split('-')[0].toLowerCase();
      const isIndic = INDIC_LANGUAGES.includes(baseLang);
      const fontFamily = resolveFont(baseLang);
      const boldNumFont =
        FontFamily.InterBold || FontFamily.InterRegular || fontFamily;
      const mediumNumFont =
        FontFamily.InterMedium || FontFamily.InterRegular || fontFamily;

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
          paddingHorizontal: scale(16),
          paddingTop: verticalScale(12),
          paddingBottom: verticalScale(96),
          backgroundColor: palette.white,
        },

        modeSection: {
          width: '100%',
          alignItems: 'center',
        },

        manualRow: {
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: verticalScale(4),
        },

        malaCenter: {
          marginTop: verticalScale(8),
          alignItems: 'center',
          justifyContent: 'center',
        },

        stepButton: {
          width: STEP_BUTTON_SIZE,
          height: STEP_BUTTON_SIZE,
          borderRadius: STEP_BUTTON_SIZE / 2,
          backgroundColor: palette.gray100,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: palette.primary,
          shadowOffset: {
            width: 0,
            height: verticalScale(2),
          },
          shadowOpacity: 0.14,
          shadowRadius: moderateScale(3),
          elevation: 2,
        },

        stepButtonText: {
          fontFamily: boldNumFont,
          fontSize: moderateScale(20),
          lineHeight: moderateScale(24),
          color: palette.textPrimary,
          includeFontPadding: false,
        },

        ringTouchable: {
          alignItems: 'center',
          justifyContent: 'center',
        },

        ringContainer: {
          width: MALA_RING_SIZE,
          height: MALA_RING_SIZE,
          borderRadius: MALA_RING_SIZE / 2,
          backgroundColor: palette.cardBg,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'visible',
        },

        beadOuter: {
          position: 'absolute',
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
          paddingTop: scale(1.5),
          paddingLeft: scale(1.5),
          shadowColor: palette.purpleDarkest,
          shadowOffset: {
            width: 0,
            height: verticalScale(1.5),
          },
          shadowOpacity: 0.22,
          shadowRadius: moderateScale(2),
          elevation: 2,
        },

        beadHighlight: {
          width: scale(3),
          height: scale(3),
          borderRadius: scale(1.5),
          backgroundColor: palette.white,
          opacity: 0.65,
        },

        beadPending: {
          backgroundColor: palette.sankalpTrack,
          borderWidth: 1,
          borderColor: palette.cardBorder,
        },

        beadCompleted: {
          backgroundColor: palette.secondary,
          borderWidth: 1,
          borderColor: palette.primary,
        },

        beadGuru: {
          backgroundColor: palette.primary,
          borderWidth: 1.25,
          borderColor: palette.secondary,
        },

        beadCurrent: {
          backgroundColor: palette.secondary,
          borderWidth: 1.5,
          borderColor: palette.buttonPrimary,
          shadowColor: palette.secondary,
          shadowOffset: {
            width: 0,
            height: 0,
          },
          shadowOpacity: 0.65,
          shadowRadius: moderateScale(5),
          elevation: 4,
          transform: [{ scale: 1.25 }],
        },

        ringInnerDisc: {
          width: INNER_DISC_SIZE,
          height: INNER_DISC_SIZE,
          borderRadius: INNER_DISC_SIZE / 2,
          backgroundColor: palette.creamBg,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },

        ringCenterImage: {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          opacity: 0.42,
        },

        ringCenterScrim: {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: palette.cardBg,
          opacity: 0.55,
        },

        floatingNaamWrap: {
          position: 'absolute',
          zIndex: 10,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: scale(10),
          paddingVertical: verticalScale(2),
        },

        floatingNaamText: {
          fontFamily,
          fontSize: moderateScale(isIndic ? 15 : 13.5),
          lineHeight: moderateScale(isIndic ? 22 : 18),
          textShadowColor: palette.white,
          textShadowOffset: {
            width: 0,
            height: verticalScale(1),
          },
          textShadowRadius: moderateScale(6),
          includeFontPadding: false,
        },

        ringCenter: {
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: scale(12),
          zIndex: 1,
        },

        ringRadhaAccent: {
          fontFamily,
          fontSize: moderateScale(isIndic ? 14 : 13),
          lineHeight: moderateScale(isIndic ? 20 : 18),
          color: palette.secondary,
          textShadowColor: palette.sankalpTrack,
          textShadowOffset: {
            width: 0,
            height: verticalScale(1),
          },
          textShadowRadius: moderateScale(4),
          marginBottom: verticalScale(1),
          includeFontPadding: false,
        },

        countText: {
          fontFamily: boldNumFont,
          fontSize: moderateScale(32),
          lineHeight: moderateScale(38),
          color: palette.textPrimary,
          includeFontPadding: false,
        },

        targetText: {
          fontFamily: mediumNumFont,
          fontSize: moderateScale(isIndic ? 12.5 : 12),
          lineHeight: moderateScale(isIndic ? 17 : 15),
          color: palette.textSecondary,
          marginTop: verticalScale(1),
          includeFontPadding: false,
        },

        tapHintText: {
          fontFamily,
          fontSize: moderateScale(isIndic ? 10 : 9.5),
          lineHeight: moderateScale(isIndic ? 14 : 13),
          color: palette.textSecondary,
          marginTop: verticalScale(3),
          textAlign: 'center',
          includeFontPadding: false,
        },

        mantraTitle: {
          width: '100%',
          fontFamily,
          fontSize: moderateScale(isIndic ? 18 : 16),
          lineHeight: moderateScale(isIndic ? 26 : 22),
          color: palette.secondary,
          textShadowColor: palette.sankalpTrack,
          textShadowOffset: {
            width: 0,
            height: verticalScale(1),
          },
          textShadowRadius: moderateScale(4),
          marginTop: verticalScale(16),
          paddingHorizontal: scale(8),
          textAlign: 'center',
          includeFontPadding: false,
        },

        statsRow: {
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: scale(10),
          marginTop: verticalScale(12),
        },

        statCard: {
          flex: 1,
          flexBasis: 0,
          minWidth: 0,
          backgroundColor: palette.gray100,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          borderRadius: moderateScale(12),
          paddingVertical: verticalScale(10),
          paddingHorizontal: scale(6),
          alignItems: 'center',
          justifyContent: 'center',
        },

        statValue: {
          fontFamily: boldNumFont,
          fontSize: moderateScale(16),
          lineHeight: moderateScale(22),
          color: palette.textPrimary,
          includeFontPadding: false,
        },

        statLabel: {
          fontFamily,
          fontSize: moderateScale(isIndic ? 12 : 11.5),
          lineHeight: moderateScale(isIndic ? 17 : 15),
          color: palette.textSecondary,
          marginTop: verticalScale(2),
          textAlign: 'center',
          includeFontPadding: false,
        },

        resetButton: {
          width: '100%',
          marginTop: verticalScale(12),
        },

        resetButtonText: {
          fontFamily,
          fontSize: moderateScale(isIndic ? 15 : 14),
          lineHeight: moderateScale(isIndic ? 21 : 18),
          color: palette.white,
          includeFontPadding: false,
        },

        actionsRow: {
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: scale(10),
          marginTop: verticalScale(12),
        },

        actionCard: {
          flex: 1,
          flexBasis: 0,
          minWidth: 0,
          backgroundColor: palette.gray100,
          borderWidth: 1,
          borderColor: palette.cardBorder,
          borderRadius: moderateScale(12),
          paddingVertical: verticalScale(11),
          paddingHorizontal: scale(6),
          alignItems: 'center',
          justifyContent: 'center',
          gap: verticalScale(6),
        },

        actionCardActive: {
          borderColor: palette.primary,
        },

        actionBadge: {
          width: ACTION_BADGE_SIZE,
          height: ACTION_BADGE_SIZE,
          borderRadius: ACTION_BADGE_SIZE / 2,
          backgroundColor: palette.sankalpTrack,
          alignItems: 'center',
          justifyContent: 'center',
        },

        actionBadgeActive: {
          backgroundColor: palette.secondary,
        },

        actionIcon: {
          fontFamily: boldNumFont,
          fontSize: moderateScale(14),
          lineHeight: moderateScale(18),
          color: palette.charcoalDark,
          includeFontPadding: false,
        },

        actionTitle: {
          fontFamily,
          fontSize: moderateScale(isIndic ? 12 : 11.5),
          lineHeight: moderateScale(isIndic ? 17 : 15),
          color: palette.charcoalDark,
          textAlign: 'center',
          includeFontPadding: false,
        },
      });
    }, [palette, language]);
  };

  export default useJapCounterStyles;