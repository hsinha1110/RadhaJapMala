
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { commonColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';

import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

export type SupportedLanguage =
    | 'hi'
    | 'en'
    | 'bn'
    | 'mr'
    | 'ta'
    | 'gu';

interface FontPair {
    regular: string;
    semiBold: string;
}

const FONT_MAP: Record<SupportedLanguage, FontPair> = {
    hi: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    mr: {
        regular: FontFamily.NotoSansDevanagariRegular,
        semiBold: FontFamily.NotoSansDevanagariSemiBold,
    },
    gu: {
        regular: FontFamily.NotoSansGujaratiRegular,
        semiBold: FontFamily.NotoSansGujaratiSemiBold,
    },
    ta: {
        regular: FontFamily.NotoSansTamilRegular,
        semiBold: FontFamily.NotoSansTamilSemiBold,
    },
    bn: {
        regular: FontFamily.NotoSansBengaliRegular,
        semiBold: FontFamily.NotoSansBengaliSemiBold,
    },
    en: {
        regular: FontFamily.InterRegular,
        semiBold: FontFamily.InterSemiBold,
    },
};

const SUPPORTED_LANG_SET = new Set<string>(
    Object.keys(FONT_MAP),
);

/**
 * Normalize language codes:
 * hi-IN -> hi
 * en-US -> en
 * mr_IN -> mr
 */
export const normalizeLanguage = (
    language?: string,
): SupportedLanguage => {
    const baseLanguage = (language || 'hi')
        .toLowerCase()
        .split(/[-_]/)[0];

    if (SUPPORTED_LANG_SET.has(baseLanguage)) {
        return baseLanguage as SupportedLanguage;
    }

    return 'hi';
};

/**
 * Resolve font family according to selected language.
 */
export const resolveFont = (language?: string) => {
    const lang = normalizeLanguage(language);

    const pair = FONT_MAP[lang] || FONT_MAP.hi;

    return {
        regular: pair.regular,
        semiBold: pair.semiBold,
        lang,
    };
};

const PAD_H = scale(16);
const PAD_TOP = verticalScale(14);
const PAD_BOTTOM = verticalScale(28);

const CARD_PAD = scale(18);
const CARD_RADIUS = moderateScale(20);

const TAB_RADIUS = moderateScale(14);
const PILL_RADIUS = moderateScale(10);

export const useYourProgressStyles = (
    language?: string,
) => {
    const lang = normalizeLanguage(language);

    return useMemo(() => {
        const { regular, semiBold } =
            FONT_MAP[lang] || FONT_MAP.hi;

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: commonColors.white,
            },

            scrollContent: {
                flexGrow: 1,
                paddingHorizontal: PAD_H,
                paddingTop: PAD_TOP,
                paddingBottom: PAD_BOTTOM,
            },

            tabContainer: {
                flexDirection: 'row',
                backgroundColor: commonColors.creamBg,
                borderRadius: TAB_RADIUS,
                padding: scale(4),
                marginBottom: verticalScale(16),
                overflow: 'hidden',
            },

            tabPill: {
                flex: 1,
                paddingVertical: verticalScale(10),
                paddingHorizontal: scale(6),
                borderRadius: PILL_RADIUS,
                alignItems: 'center',
                justifyContent: 'center',
            },

            tabPillActive: {
                backgroundColor: commonColors.purpleDeep,
            },

            tabText: {
                fontFamily: semiBold,
                fontSize: moderateScale(13.5),
                lineHeight: moderateScale(19),
                color: commonColors.lightPurpleTextSecondary,
                textAlign: 'center',
                includeFontPadding: false,
            },

            tabTextActive: {
                color: commonColors.creamBg,
            },

            dateRow: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: scale(4),
                marginBottom: verticalScale(16),
            },

            arrowBtn: {
                width: scale(38),
                height: scale(38),
                borderRadius: moderateScale(19),
                backgroundColor: commonColors.cardBg,
                borderWidth: 1,
                borderColor: commonColors.cardBorder,
                alignItems: 'center',
                justifyContent: 'center',
            },

            arrowText: {
                fontFamily: semiBold,
                fontSize: moderateScale(20),
                lineHeight: moderateScale(24),
                color: commonColors.purpleDeep,
                includeFontPadding: false,
            },

            dateText: {
                flex: 1,
                textAlign: 'center',
                fontFamily: semiBold,
                fontSize: moderateScale(15.5),
                lineHeight: moderateScale(22),
                color: commonColors.textPrimary,
                includeFontPadding: false,
                marginHorizontal: scale(8),
            },

            mainCard: {
                backgroundColor: commonColors.cardBg,
                borderRadius: CARD_RADIUS,
                borderWidth: 1,
                borderColor: commonColors.cardBorder,
                padding: CARD_PAD,
                marginBottom: verticalScale(16),
            },

            totalCount: {
                fontFamily: semiBold,
                fontSize: moderateScale(32),
                lineHeight: moderateScale(38),
                color: commonColors.textPrimary,
                includeFontPadding: false,
            },

            totalSub: {
                fontFamily: regular,
                fontSize: moderateScale(13.5),
                lineHeight: moderateScale(19),
                color: commonColors.lightPurpleTextSecondary,
                marginTop: verticalScale(2),
                marginBottom: verticalScale(12),
                includeFontPadding: false,
            },

            chartWrapper: {
                marginTop: verticalScale(6),
            },

            grid: {
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                rowGap: verticalScale(12),
            },

            statCard: {
                width: '48.2%',
                backgroundColor: commonColors.cardBg,
                borderRadius: moderateScale(16),
                borderWidth: 1,
                borderColor: commonColors.cardBorder,
                paddingHorizontal: scale(14),
                paddingVertical: verticalScale(14),
                flexDirection: 'row',
                alignItems: 'center',
                gap: scale(10),
            },

            statTextWrap: {
                flex: 1,
            },
            statIconContainer: {
                width: scale(42),
                height: scale(42),
                borderRadius: moderateScale(14),
                backgroundColor: commonColors.creamBg,
                alignItems: 'center',
                justifyContent: 'center',
            },

            statIcon: {
                fontSize: moderateScale(21),
                lineHeight: moderateScale(26),
                includeFontPadding: false,
            },


            statValue: {
                fontFamily: semiBold,
                fontSize: moderateScale(18),
                lineHeight: moderateScale(23),
                color: commonColors.textPrimary,
                includeFontPadding: false,
            },

            statLabel: {
                fontFamily: regular,
                fontSize: moderateScale(12.5),
                lineHeight: moderateScale(18),
                color: commonColors.lightPurpleTextSecondary,
                marginTop: verticalScale(2),
                includeFontPadding: false,
            },

            analysisCard: {
                backgroundColor: commonColors.cardBg,
                borderRadius: moderateScale(18),
                borderWidth: 1,
                borderColor: commonColors.cardBorder,
                padding: scale(16),
            },

            analysisTitle: {
                fontFamily: semiBold,
                fontSize: moderateScale(15),
                lineHeight: moderateScale(22),
                color: commonColors.purpleDeep,
                marginBottom: verticalScale(6),
                includeFontPadding: false,
            },

            analysisBody: {
                fontFamily: regular,
                fontSize: moderateScale(13.5),
                lineHeight: moderateScale(21),
                color: commonColors.textPrimary,
                includeFontPadding: false,
            },

            weekRow: {
                flexDirection: 'row',
                justifyContent: 'space-around',
                marginBottom: verticalScale(8),
            },

            weekDayText: {
                width: '14.28%',
                textAlign: 'center',
                fontFamily: semiBold,
                fontSize: moderateScale(12),
                lineHeight: moderateScale(17),
                color: commonColors.lightPurpleTextSecondary,
                includeFontPadding: false,
            },

            calendarGrid: {
                flexDirection: 'row',
                flexWrap: 'wrap',
            },

            dayCell: {
                width: '14.28%',
                alignItems: 'center',
                marginVertical: verticalScale(4),
            },

            dayCircle: {
                width: scale(34),
                height: scale(34),
                borderRadius: moderateScale(17),
                alignItems: 'center',
                justifyContent: 'center',
            },

            dayCircleActive: {
                backgroundColor: commonColors.secondary,
            },

            dayCircleSelected: {
                backgroundColor: commonColors.purpleDeep,
            },

            dayText: {
                fontFamily: regular,
                fontSize: moderateScale(13),
                lineHeight: moderateScale(18),
                color: commonColors.textPrimary,
                includeFontPadding: false,
            },

            dayTextActive: {
                fontFamily: semiBold,
                color: commonColors.textPrimary,
            },

            dayTextSelected: {
                fontFamily: semiBold,
                color: commonColors.creamBg,
            },
        });
    }, [lang]);
};

export default useYourProgressStyles;
