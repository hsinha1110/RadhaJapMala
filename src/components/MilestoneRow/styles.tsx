
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

type SupportedLang = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

interface FontPair {
    regular: string;
    semiBold: string;
}

const FONT_MAP: Record<SupportedLang, FontPair> = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    en: {
        regular: FontFamily.InterRegular,
        semiBold: FontFamily.InterSemiBold,
    },
    mr: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    gu: {
        regular: FontFamily.NotoSansGujaratiRegular,
        semiBold: FontFamily.NotoSansGujaratiSemiBold,
    },
    bn: {
        regular: FontFamily.NotoSansBengaliRegular,
        semiBold: FontFamily.NotoSansBengaliSemiBold,
    },
    ta: {
        regular: FontFamily.NotoSansTamilRegular,
        semiBold: FontFamily.NotoSansTamilSemiBold,
    },
};

const INDIC_LANGS = new Set<SupportedLang>([
    'hi',
    'mr',
    'gu',
    'bn',
    'ta',
]);

const DARK_THEMES = new Set<ThemeType>(['dark', 'purple']);

const ROW_RADIUS = moderateScale(14);
const BTN_RADIUS = moderateScale(12);
const BADGE_RADIUS = moderateScale(8);

const normalizeLang = (language?: string): SupportedLang => {
    const base = (language || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase();

    return Object.prototype.hasOwnProperty.call(FONT_MAP, base)
        ? (base as SupportedLang)
        : 'hi';
};

export const useMilestoneRowStyles = (
    theme: ThemeType = 'light',
    language: string = 'hi',
) => {
    const langCode = normalizeLang(language);

    return useMemo(() => {
        const palette = Colors[theme] ?? Colors.light;
        const isDark = DARK_THEMES.has(theme);
        const isIndic = INDIC_LANGS.has(langCode);

        const fonts = FONT_MAP[langCode];
        const accentColor = isDark
            ? palette.secondary
            : palette.primary;

        return StyleSheet.create({
            milestoneRow: {
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: palette.cardBg,
                borderRadius: ROW_RADIUS,
                borderWidth: 1,
                borderColor: palette.cardBorder,
                paddingHorizontal: scale(12),
                paddingVertical: verticalScale(12),
                gap: scale(10),
            },

            milestoneRowUnlocked: {
                borderColor: palette.primary,
            },

            milestoneIconWrap: {
                width: moderateScale(28),
                alignItems: 'center',
                justifyContent: 'center',
            },

            milestoneInfo: {
                flex: 1,
                minWidth: 0,
                gap: verticalScale(2),
            },

            milestoneTitle: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(isIndic ? 14.5 : 14),
                lineHeight: moderateScale(isIndic ? 20 : 19),
                color: palette.text,
                includeFontPadding: false,
            },

            milestoneSub: {
                fontFamily: fonts.regular,
                fontSize: moderateScale(isIndic ? 12.5 : 12),
                lineHeight: moderateScale(isIndic ? 18 : 17),
                color: palette.textSecondary,
                includeFontPadding: false,
            },

            milestoneBadge: {
                backgroundColor: palette.surface,
                borderRadius: BADGE_RADIUS,
                borderWidth: 1,
                borderColor: palette.inputBorder,
                paddingHorizontal: scale(8),
                paddingVertical: verticalScale(4),
            },

            milestoneBadgeNoShrink: {
                flexShrink: 0,
            },

            milestoneBadgeText: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(isIndic ? 12 : 11.5),
                lineHeight: moderateScale(isIndic ? 16 : 15),
                color: accentColor,
                includeFontPadding: false,
            },

            repairBtn: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: palette.primary,
                paddingHorizontal: scale(12),
                paddingVertical: verticalScale(9),
                borderRadius: BTN_RADIUS,
                gap: scale(6),
            },

            repairBtnText: {
                fontFamily: fonts.semiBold,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 18 : 17),
                color: palette.white,
                includeFontPadding: false,
            },

            milestoneBtnNoShrink: {
                flexShrink: 0,
                paddingHorizontal: scale(10),
                paddingVertical: verticalScale(7),
            },

            actionDisabled: {
                opacity: 0.45,
            },
        });
    }, [theme, langCode]);
};

export default useMilestoneRowStyles;
