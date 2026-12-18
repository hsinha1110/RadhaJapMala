
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import {
    AppColors,
    Colors,
    ThemeType,
} from '@/styles/colors';

import FontFamily from '@/styles/fontFamily';

import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';

// Supported languages
const INDIC_LANGUAGES = new Set([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

// Font mapping
const FONT_MAP: Record<string, string> = {
    hi: FontFamily.NotoSansDevanagariMedium,
    mr: FontFamily.NotoSansDevanagariMedium,
    ta: FontFamily.NotoSansTamilMedium,
    gu: FontFamily.NotoSansGujaratiMedium,
    bn: FontFamily.NotoSansBengaliMedium,
    en: FontFamily.InterMedium,
};

const DEFAULT_FONT = FontFamily.InterMedium;

// Precomputed dimensions
const DEFAULT_CURVE_HEIGHT = verticalScale(18);

const OUTER_PADDING_BOTTOM = verticalScale(6);
const CONTAINER_PADDING_TOP = verticalScale(6);
const CONTAINER_PADDING_BOTTOM = verticalScale(8);

const CONTAINER_PADDING_HORIZONTAL = scale(8);
const LEFT_GROUP_GAP = scale(8);

const BADGE_SIZE = moderateScale(40);

const ICON_BUTTON_SIZE = moderateScale(40);
const ICON_BUTTON_RADIUS = ICON_BUTTON_SIZE / 2;

const CENTER_TITLE_PADDING = moderateScale(8);

const TITLE_SIZE_INDIC = moderateScale(19);
const TITLE_SIZE_EN = moderateScale(18);

const TITLE_LINE_HEIGHT_INDIC = moderateScale(25);
const TITLE_LINE_HEIGHT_EN = moderateScale(23);

const SUBTITLE_SIZE = moderateScale(11.5);
const SUBTITLE_LINE_HEIGHT = moderateScale(15);

const ACTIONS_GAP = moderateScale(6);

const STREAK_RADIUS = moderateScale(16);
const STREAK_PADDING_HORIZONTAL = moderateScale(8);
const STREAK_PADDING_VERTICAL = verticalScale(4);
const STREAK_ITEM_GAP = moderateScale(3);

const STREAK_FONT_SIZE = moderateScale(12);
const STREAK_LINE_HEIGHT_INDIC = moderateScale(17);
const STREAK_LINE_HEIGHT_EN = moderateScale(15);

const useAppHeaderStyles = (
    isRTL: boolean,
    theme: ThemeType,
    language: string,
    topInset: number = 0,
    curveHeight: number = DEFAULT_CURVE_HEIGHT,
) => {
    const baseLang = (language || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase();

    return useMemo(() => {
        const palette = (
            Colors[theme] ?? Colors.light
        ) as AppColors;

        const isIndic = INDIC_LANGUAGES.has(baseLang);

        const activeFont =
            FONT_MAP[baseLang] ?? DEFAULT_FONT;

        // Keep fallback compatible with the existing color type.
        const streakPillBackground =
            (palette as unknown as Record<string, string>)
                .whiteOpacity60 ?? palette.transparent;

        return StyleSheet.create({
            outerWrapper: {
                width: '100%',
                backgroundColor: palette.white,
                paddingBottom:
                    curveHeight + OUTER_PADDING_BOTTOM,
            },

            container: {
                paddingTop:
                    topInset + CONTAINER_PADDING_TOP,
                paddingBottom: CONTAINER_PADDING_BOTTOM,
                paddingHorizontal: CONTAINER_PADDING_HORIZONTAL,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
            },

            leftGroup: {
                flex: 1,
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: LEFT_GROUP_GAP,
            },

            badgeCircle: {
                width: BADGE_SIZE,
                height: BADGE_SIZE,
                borderRadius: BADGE_SIZE / 2,
                backgroundColor: palette.headerBadgeBg,
                borderWidth: 2,
                borderColor: palette.headerBadgeBorder,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            },

            badgeImage: {
                width: '100%',
                height: '100%',
            },

            titleBlock: {
                flex: 1,
                justifyContent: 'center',
            },

            centeredTitleBlock: {
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: CENTER_TITLE_PADDING,
            },

            title: {
                fontFamily: activeFont,
                fontSize: isIndic
                    ? TITLE_SIZE_INDIC
                    : TITLE_SIZE_EN,
                lineHeight: isIndic
                    ? TITLE_LINE_HEIGHT_INDIC
                    : TITLE_LINE_HEIGHT_EN,
                fontWeight: '700',
                color: palette.headerTitleText,
                includeFontPadding: false,
            },

            centeredTitleText: {
                textAlign: 'center',
            },

            subtitle: {
                fontFamily: FontFamily.InterMedium,
                fontSize: SUBTITLE_SIZE,
                lineHeight: SUBTITLE_LINE_HEIGHT,
                color: palette.headerSubtitleText,
                includeFontPadding: false,
            },

            iconButton: {
                width: ICON_BUTTON_SIZE,
                height: ICON_BUTTON_SIZE,
                borderRadius: ICON_BUTTON_RADIUS,
                alignItems: 'center',
                justifyContent: 'center',
            },

            rightActionsGroup: {
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                flexShrink: 0,
                gap: ACTIONS_GAP,
            },

            streakPill: {
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: "transparent",
                borderWidth: 1,
                borderColor: palette.headerGoldTrim,
                borderRadius: STREAK_RADIUS,
                paddingHorizontal: STREAK_PADDING_HORIZONTAL,
                paddingVertical: STREAK_PADDING_VERTICAL,
                gap: STREAK_ITEM_GAP,
            },

            streakCountText: {
                fontFamily: activeFont,
                fontSize: STREAK_FONT_SIZE,
                lineHeight: isIndic
                    ? STREAK_LINE_HEIGHT_INDIC
                    : STREAK_LINE_HEIGHT_EN,
                fontWeight: '700',
                color: palette.headerGoldTrim,
                includeFontPadding: false,
            },

            actionSpacer: {
                width: ICON_BUTTON_SIZE,
            },
        });
    }, [
        isRTL,
        theme,
        baseLang,
        topInset,
        curveHeight,
    ]);
};

export default useAppHeaderStyles;
