
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import FontFamily from '@/styles/fontFamily';
import {
    moderateScale,
    scale,
    verticalScale,
} from '@/styles/scaling';
import { AppColors, Colors } from '@/styles/colors';

export type ModeTabTheme = keyof typeof Colors;

type SupportedLang = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

const INDIC_LANGUAGES = new Set<SupportedLang>([
    'hi',
    'mr',
    'gu',
    'ta',
    'bn',
]);

const MAX_CACHE_ENTRIES = 24;

const FONT_MAP: Record<SupportedLang, string> = {
    hi: FontFamily.NotoSansDevanagariSemiBold,
    mr: FontFamily.NotoSansDevanagariSemiBold,
    ta: FontFamily.NotoSansTamilSemiBold,
    gu: FontFamily.NotoSansGujaratiSemiBold,
    bn: FontFamily.NotoSansBengaliSemiBold,
    en: FontFamily.InterSemiBold,
};

type ModeTabBarStyles = ReturnType<typeof createStyles>;

const STYLE_CACHE = new Map<string, ModeTabBarStyles>();

const normalizeLanguage = (language?: string): SupportedLang => {
    const base = (language || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase();

    return Object.prototype.hasOwnProperty.call(FONT_MAP, base)
        ? (base as SupportedLang)
        : 'hi';
};

const createStyles = (
    theme: ModeTabTheme,
    language: SupportedLang,
) => {
    const palette = (Colors[theme] ?? Colors.light) as AppColors;
    const isIndic = INDIC_LANGUAGES.has(language);
    const activeFont = FONT_MAP[language];

    return StyleSheet.create({
        outerWrapper: {
            paddingHorizontal: scale(16),
            paddingTop: verticalScale(10),
            paddingBottom: verticalScale(6),
        },

        container: {
            flexDirection: 'row',
            alignItems: 'stretch',
            backgroundColor: palette.cardBg,
            borderRadius: moderateScale(10),
            borderWidth: 1,
            borderColor: palette.cardBorder,
            padding: scale(3),
            overflow: 'visible',
        },

        tabButton: {
            flex: 1,
            minHeight: verticalScale(28),
            paddingVertical: verticalScale(6),
            paddingHorizontal: scale(8),
            borderRadius: moderateScale(8),
            backgroundColor: palette.transparent,
            alignItems: 'center',
            justifyContent: 'center',
        },

        tabButtonActive: {
            backgroundColor: palette.gray100,
            shadowColor: palette.purpleDarkest,
            shadowOffset: {
                width: 0,
                height: verticalScale(1.5),
            },
            shadowOpacity: 0.14,
            shadowRadius: moderateScale(2.5),
            elevation: 2,
        },

        divider: {
            width: StyleSheet.hairlineWidth,
            marginVertical: verticalScale(6),
            backgroundColor: palette.cardBorder,
        },

        tabText: {
            fontFamily: activeFont,
            fontSize: moderateScale(isIndic ? 13 : 12.5),
            lineHeight: moderateScale(isIndic ? 18 : 16),
            color: palette.textSecondary,
            textAlign: 'center',
            includeFontPadding: false,
        },

        tabTextActive: {
            color: palette.textPrimary,
        },
    });
};

const getCachedStyles = (
    theme: ModeTabTheme,
    language: SupportedLang,
): ModeTabBarStyles => {
    const cacheKey = `${theme}:${language}`;

    const cached = STYLE_CACHE.get(cacheKey);

    if (cached) {
        // Refresh cache position for LRU behavior.
        STYLE_CACHE.delete(cacheKey);
        STYLE_CACHE.set(cacheKey, cached);

        return cached;
    }

    const created = createStyles(theme, language);

    if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = STYLE_CACHE.keys().next().value;

        if (oldestKey !== undefined) {
            STYLE_CACHE.delete(oldestKey);
        }
    }

    STYLE_CACHE.set(cacheKey, created);

    return created;
};

const useModeTabBarStyles = (
    theme: ModeTabTheme,
    language: string = 'hi',
) => {
    const safeTheme = Object.prototype.hasOwnProperty.call(
        Colors,
        theme,
    )
        ? theme
        : 'light';

    const baseLang = normalizeLanguage(language);

    return useMemo(
        () => getCachedStyles(safeTheme, baseLang),
        [safeTheme, baseLang],
    );
};

export default useModeTabBarStyles;
