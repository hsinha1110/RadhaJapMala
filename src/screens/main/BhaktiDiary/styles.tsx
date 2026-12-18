
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors } from '@/styles/colors';
import type { AppColors } from '@/styles/colors';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';
import FontFamily from '@/styles/fontFamily';
import { FONT_MAP } from '@/navigation/types';

const INDIC_LANGUAGES = new Set(['hi', 'mr', 'gu', 'ta', 'bn']);

const normalizeLanguage = (language: string): string => {
    const baseLang = (language || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase();

    return Object.prototype.hasOwnProperty.call(FONT_MAP, baseLang)
        ? baseLang
        : 'en';
};

export const useBhaktiDiaryStyles = (
    language: string,
    palette: AppColors = Colors.light,
) => {
    const baseLang = normalizeLanguage(language);

    return useMemo(() => {
        const {
            regular: regularFont,
            medium: mediumFont,
            semiBold: semiBoldFont,
        } = FONT_MAP[baseLang] ?? FONT_MAP.en;

        const isIndic = INDIC_LANGUAGES.has(baseLang);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.white,
            },

            scrollContent: {
                flexGrow: 1,
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(8),
                paddingBottom: verticalScale(96),
            },

            emptyScrollContent: {
                flexGrow: 1,
                justifyContent: 'center',
                paddingHorizontal: scale(16),
                paddingBottom: verticalScale(96),
            },

            entryCard: {
                marginTop: verticalScale(12),
                backgroundColor: palette.surface ?? palette.gray50,
                borderWidth: 1.2,
                borderColor: palette.cardBorder ?? palette.secondary,
                borderRadius: moderateScale(16),
                paddingVertical: verticalScale(12),
                paddingHorizontal: scale(12),
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: scale(12),
                shadowColor: palette.charcoalDark,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 5,
                elevation: 2,
            },

            dayBadge: {
                width: moderateScale(44),
                height: moderateScale(44),
                borderRadius: moderateScale(12),
                backgroundColor: palette.primary,
                alignItems: 'center',
                justifyContent: 'center',
            },

            dayBadgeText: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(17),
                lineHeight: moderateScale(22),
                color: palette.white,
                textAlign: 'center',
                includeFontPadding: false,
            },

            entryBody: {
                flex: 1,
            },

            entryHeaderRow: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: verticalScale(4),
                gap: scale(8),
            },

            dateText: {
                flex: 1,
                fontFamily: mediumFont,
                fontSize: moderateScale(isIndic ? 14.5 : 14),
                lineHeight: moderateScale(isIndic ? 21 : 19),
                color: palette.charcoalDark,
                includeFontPadding: false,
            },

            deleteText: {
                fontFamily: mediumFont,
                fontSize: moderateScale(isIndic ? 13 : 12.5),
                lineHeight: moderateScale(isIndic ? 18 : 17),
                color: palette.error ?? palette.primary,
                includeFontPadding: false,
            },

            bodyText: {
                fontFamily: regularFont,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 21 : 19),
                color: palette.textSecondary ?? palette.gray600,
                includeFontPadding: false,
            },

            emptyCard: {
                backgroundColor: palette.surface ?? palette.gray50,
                borderWidth: 1.2,
                borderColor: palette.cardBorder ?? palette.secondary,
                borderRadius: moderateScale(16),
                paddingVertical: verticalScale(20),
                paddingHorizontal: scale(16),
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
            },

            emptyTitle: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 15 : 14.5),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.charcoalDark,
                textAlign: 'center',
                marginBottom: verticalScale(4),
                includeFontPadding: false,
            },

            fab: {
                position: 'absolute',
                right: scale(20),
                bottom: verticalScale(24),
                width: moderateScale(54),
                height: moderateScale(54),
                borderRadius: moderateScale(27),
                backgroundColor: palette.primary,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: palette.charcoalDark,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.16,
                shadowRadius: 6,
                elevation: 4,
            },

            fabText: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(28),
                lineHeight: moderateScale(32),
                color: palette.white,
                textAlign: 'center',
                includeFontPadding: false,
            },

            modalBackdrop: {
                flex: 1,
                backgroundColor: 'rgba(0,0,0,0.45)',
                justifyContent: 'center',
                paddingHorizontal: scale(16),
            },

            modalCard: {
                backgroundColor: palette.white,
                borderWidth: 1.2,
                borderColor: palette.cardBorder ?? palette.secondary,
                borderRadius: moderateScale(16),
                paddingVertical: verticalScale(16),
                paddingHorizontal: scale(16),
            },

            modalTitle: {
                fontFamily: semiBoldFont,
                fontSize: moderateScale(isIndic ? 15.5 : 15),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.charcoalDark,
                marginBottom: verticalScale(10),
                includeFontPadding: false,
            },

            inputBox: {
                minHeight: verticalScale(96),
                borderWidth: 1,
                borderColor: palette.inputBorder ?? palette.cardBorder,
                borderRadius: moderateScale(12),
                paddingHorizontal: scale(12),
                paddingVertical: verticalScale(10),
                color: palette.textPrimary ?? palette.charcoalDark,
                textAlignVertical: 'top',
                marginBottom: verticalScale(12),
            },

            modalActions: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: scale(12),
            },

            cancelBtn: {
                paddingVertical: verticalScale(10),
                paddingHorizontal: scale(12),
            },

            cancelText: {
                fontFamily: mediumFont,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 20 : 19),
                color: palette.gray600,
                includeFontPadding: false,
            },

            saveBtnWrap: {
                flex: 1,
            },
        });
    }, [palette, baseLang]);
};

export default useBhaktiDiaryStyles;
