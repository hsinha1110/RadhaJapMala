import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { commonColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'mr' | 'ta' | 'gu';

export const normalizeLanguage = (language?: string): SupportedLanguage => {
    const baseLang = (language || 'hi').toLowerCase().split('-')[0];
    switch (baseLang) {
        case 'hi':
            return 'hi';
        case 'en':
            return 'en';
        case 'bn':
            return 'bn';
        case 'mr':
            return 'mr';
        case 'ta':
            return 'ta';
        case 'gu':
            return 'gu';
        default:
            return 'hi';
    }
};

export const resolveFont = (language?: string) => {
    const lang = normalizeLanguage(language);

    switch (lang) {
        case 'hi':
        case 'mr':
            return {
                regular: FontFamily.NotoSansDevanagariRegular,
                semiBold: FontFamily.NotoSansDevanagariSemiBold,
                lang,
            };

        case 'gu':
            return {
                regular: FontFamily.NotoSansGujaratiRegular,
                semiBold: FontFamily.NotoSansGujaratiSemiBold,
                lang,
            };

        case 'ta':
            return {
                regular: FontFamily.NotoSansTamilRegular,
                semiBold: FontFamily.NotoSansTamilSemiBold,
                lang,
            };

        case 'bn':
            return {
                regular: FontFamily.NotoSansBengaliRegular,
                semiBold: FontFamily.NotoSansBengaliSemiBold,
                lang,
            };

        case 'en':
        default:
            return {
                regular: FontFamily.InterRegular,
                semiBold: FontFamily.InterSemiBold,
                lang: 'en' as SupportedLanguage,
            };
    }
};

export const useYourProgressStyles = (language?: string) => {
    return useMemo(() => {
        const { regular, semiBold } = resolveFont(language);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: commonColors.white,
            },

            scrollContent: {
                flexGrow: 1,
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(14),
                paddingBottom: verticalScale(28),
            },

            tabContainer: {
                flexDirection: 'row',
                backgroundColor: commonColors.creamBg,
                borderTopLeftRadius: 14,
                borderTopRightRadius: 14,
                borderBottomLeftRadius: 14,
                borderBottomRightRadius: 14,
                borderRadius: 14,
                padding: scale(4),
                marginBottom: verticalScale(16),
                overflow: 'hidden',
            },

            tabPill: {
                flex: 1,
                paddingVertical: verticalScale(10),
                paddingHorizontal: scale(6),
                borderRadius: moderateScale(10),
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
            },

            dateText: {
                fontFamily: semiBold,
                fontSize: moderateScale(15.5),
                lineHeight: moderateScale(22),
                color: commonColors.textPrimary,
            },

            mainCard: {
                backgroundColor: commonColors.cardBg,
                borderRadius: moderateScale(20),
                borderWidth: 1,
                borderColor: commonColors.cardBorder,
                padding: scale(18),
                marginBottom: verticalScale(16),
            },

            totalCount: {
                fontFamily: semiBold,
                fontSize: moderateScale(32),
                lineHeight: moderateScale(38),
                color: commonColors.textPrimary,
            },

            totalSub: {
                fontFamily: regular,
                fontSize: moderateScale(13.5),
                lineHeight: moderateScale(19),
                color: commonColors.lightPurpleTextSecondary,
                marginTop: verticalScale(2),
                marginBottom: verticalScale(12),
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

            statIcon: {
                fontSize: moderateScale(21),
                lineHeight: moderateScale(26),
            },

            statValue: {
                fontFamily: semiBold,
                fontSize: moderateScale(18),
                lineHeight: moderateScale(23),
                color: commonColors.textPrimary,
            },

            statLabel: {
                fontFamily: regular,
                fontSize: moderateScale(12.5),
                lineHeight: moderateScale(18),
                color: commonColors.lightPurpleTextSecondary,
                marginTop: verticalScale(2),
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
            },

            analysisBody: {
                fontFamily: regular,
                fontSize: moderateScale(13.5),
                lineHeight: moderateScale(21),
                color: commonColors.textPrimary,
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
    }, [language]);
};

export default useYourProgressStyles;