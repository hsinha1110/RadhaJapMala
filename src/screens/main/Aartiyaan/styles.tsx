import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModal';
import { Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

const INDIC_LANGS = new Set<AartiLangCode>(['hi', 'mr', 'gu', 'bn', 'ta']);
const DARK_THEMES = new Set<ThemeType>(['dark', 'purple']);

type FontWeight = 'regular' | 'medium' | 'bold';

const FONT_MAP: Record<AartiLangCode, Record<FontWeight, string>> = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular,
        medium: FontFamily.NotoSansDevanagariMedium,
        bold: FontFamily.NotoSansDevanagariBold,
    },
    mr: {
        regular: FontFamily.NotoSansDevanagariRegular,
        medium: FontFamily.NotoSansDevanagariMedium,
        bold: FontFamily.NotoSansDevanagariBold,
    },
    ta: {
        regular: FontFamily.NotoSansTamilRegular,
        medium: FontFamily.NotoSansTamilMedium,
        bold: FontFamily.NotoSansTamilBold,
    },
    gu: {
        regular: FontFamily.NotoSansGujaratiRegular,
        medium: FontFamily.NotoSansGujaratiMedium,
        bold: FontFamily.NotoSansGujaratiBold,
    },
    bn: {
        regular: FontFamily.NotoSansBengaliRegular,
        medium: FontFamily.NotoSansBengaliMedium,
        bold: FontFamily.NotoSansBengaliBold,
    },
    en: {
        regular: FontFamily.InterRegular,
        medium: FontFamily.InterMedium,
        bold: FontFamily.InterBold,
    },
};

const PAD_H_16 = scale(16);
const LIST_PAD_TOP = verticalScale(14);
const LIST_PAD_BOTTOM = verticalScale(32);
const LIST_GAP = verticalScale(12);
const CARD_RADIUS = moderateScale(16);
const MODAL_RADIUS = moderateScale(24);
const CHEVRON_SIZE = moderateScale(24);
const CHEVRON_LH = moderateScale(26);
const CLOSE_BTN_SIZE = moderateScale(13);
const CLOSE_BTN_LH = moderateScale(16);

const useAartisStyles = (language: AartiLangCode, theme: ThemeType) => {
    return useMemo(() => {
        const palette = Colors[theme] ?? Colors.light;
        const isDarkTheme = DARK_THEMES.has(theme);
        const indic = INDIC_LANGS.has(language);
        const fonts = FONT_MAP[language] ?? FONT_MAP.hi;
        const accentTitleColor = isDarkTheme ? palette.secondary : palette.primary;

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },
            listContent: {
                paddingHorizontal: PAD_H_16,
                paddingTop: LIST_PAD_TOP,
                paddingBottom: LIST_PAD_BOTTOM,
                gap: LIST_GAP,
            },
            card: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: palette.cardBg,
                borderWidth: 1,
                borderColor: palette.cardBorder,
                borderRadius: CARD_RADIUS,
                paddingHorizontal: PAD_H_16,
                paddingVertical: verticalScale(14),
            },
            cardTextWrap: {
                flex: 1,
                minWidth: 0,
                paddingRight: scale(12),
            },
            cardTitle: {
                fontFamily: fonts.bold,
                fontSize: moderateScale(indic ? 18 : 17),
                lineHeight: moderateScale(indic ? 26 : 23),
                color: accentTitleColor,
                includeFontPadding: false,
            },
            cardSubtitle: {
                fontFamily: fonts.medium,
                fontSize: moderateScale(indic ? 14 : 13),
                lineHeight: moderateScale(indic ? 21 : 19),
                color: palette.textSecondary,
                marginTop: verticalScale(3),
                includeFontPadding: false,
            },
            cardChevron: {
                fontFamily: fonts.bold,
                fontSize: CHEVRON_SIZE,
                lineHeight: CHEVRON_LH,
                color: palette.iconPrimary,
                includeFontPadding: false,
            },
            modalBackdrop: {
                flex: 1,
                justifyContent: 'flex-end',
                backgroundColor: palette.blackOpacity60,
            },
            modalSheet: {
                maxHeight: '100%',
                minHeight: '100%',
                backgroundColor: palette.surface,
                borderTopLeftRadius: MODAL_RADIUS,
                borderTopRightRadius: MODAL_RADIUS,
                borderTopWidth: 1.5,
                borderColor: palette.cardBorder,
                overflow: 'hidden',
            },
            modalHeader: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: PAD_H_16,
                paddingVertical: verticalScale(14),
                borderBottomWidth: 1,
                borderBottomColor: palette.inputBorder,
                backgroundColor: palette.cardBg,
                gap: scale(10),
            },
            modalTitle: {
                flex: 1,
                fontFamily: fonts.bold,
                fontSize: moderateScale(indic ? 18 : 17),
                lineHeight: moderateScale(indic ? 25 : 22),
                color: accentTitleColor,
                includeFontPadding: false,
            },
            controlsRow: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: scale(6),
            },
            closeBtn: {
                paddingHorizontal: scale(10),
                paddingVertical: verticalScale(6),
                borderRadius: moderateScale(10),
                backgroundColor: palette.accent,
                borderWidth: 1,
                borderColor: palette.cardBorder,
            },
            closeBtnText: {
                fontFamily: fonts.bold,
                fontSize: CLOSE_BTN_SIZE,
                lineHeight: CLOSE_BTN_LH,
                color: palette.textPrimary,
                includeFontPadding: false,
            },
            modalScroll: {
                flex: 1,
            },
            modalScrollContent: {
                flexGrow: 1,
                paddingHorizontal: scale(18),
                paddingTop: verticalScale(14),
                paddingBottom: verticalScale(40),
            },
            lyricsText: {
                fontFamily: fonts.medium,
                fontSize: moderateScale(indic ? 18 : 16),
                lineHeight: moderateScale(indic ? 30 : 26),
                color: palette.text,
                includeFontPadding: false,
            },
            lyricsSpacing: {
                marginTop: verticalScale(14),
            },
        });
    }, [language, theme]);
};

export default useAartisStyles;