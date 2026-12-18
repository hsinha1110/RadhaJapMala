import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModalProps';

const INDIC_LANGS = new Set<AartiLangCode>(['hi', 'mr', 'gu', 'bn', 'ta']);
const MAX_CACHE_ENTRIES = 24;

type AartisStyles = ReturnType<typeof createStyles>;
const STYLE_CACHE = new Map<string, AartisStyles>();

const normalizeStyleLang = (lng?: string): AartiLangCode => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase() as AartiLangCode;
    return INDIC_LANGS.has(base) || base === 'en' ? base : 'hi';
};

const createStyles = (language: AartiLangCode, theme: ThemeType) => {
    const colors = (Colors[theme] ?? Colors.light) as AppColors;
    const indic = INDIC_LANGS.has(language);
    const cardBorderColor =
        (colors as Record<string, string>).cardBorder ?? colors.gray700;

    return StyleSheet.create({
        // Screen & List Styles
        container: {
            flex: 1,
            backgroundColor: colors.white,
        },
        listContent: {
            paddingHorizontal: 16,
            paddingTop: 14,
            paddingBottom: 32,
            gap: 12,
        },
        card: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: cardBorderColor,
            borderRadius: 16,
            paddingHorizontal: 16,
            paddingVertical: 14,
        },
        cardTextWrap: {
            flex: 1,
            minWidth: 0,
            paddingRight: 12,
        },
        cardTitle: {
            fontSize: indic ? 18 : 17,
            lineHeight: indic ? 26 : 23,
            fontWeight: '700',
            color: colors.primary,
            includeFontPadding: false,
        },
        cardSubtitle: {
            fontSize: indic ? 14 : 13,
            lineHeight: indic ? 21 : 19,
            fontWeight: '500',
            color: colors.textSecondary,
            marginTop: 3,
            includeFontPadding: false,
        },
        cardChevron: {
            fontSize: 24,
            lineHeight: 26,
            fontWeight: '600',
            color: colors.iconPrimary,
            includeFontPadding: false,
        },

        // Full Screen Modal
        modalBackdrop: {
            flex: 1,
            width: '100%',
            backgroundColor: colors.white,
        },
        modalSheet: {
            flex: 1,
            width: '100%',
            backgroundColor: colors.white,
            borderRadius: 0,
            borderWidth: 0,
            overflow: 'hidden',
        },
        modalHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 14,
            paddingVertical: 14,
            paddingTop: 60,
            borderBottomWidth: 0.5,
            borderBottomColor: colors.gray400,
            backgroundColor: colors.surface,
            gap: 8,
        },
        modalTitle: {
            flex: 1,
            minWidth: 0,
            fontSize: indic ? 18 : 17,
            lineHeight: indic ? 25 : 22,
            fontWeight: '700',
            color: colors.primary,
            includeFontPadding: false,
        },
        controlsRow: {
            flexDirection: 'row',
            alignItems: 'center',
            flexShrink: 0,
            gap: 6,
        },
        closeBtn: {
            flexShrink: 0,
            minHeight: 34,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 10,
            backgroundColor: colors.primary,
            borderWidth: 1,
            borderColor: colors.accent,
        },
        closeBtnPressed: {
            opacity: 0.8,
        },
        closeBtnText: {
            fontSize: 13,
            lineHeight: indic ? 18 : 16,
            fontWeight: '700',
            color: colors.white,
            includeFontPadding: false,
        },
        modalScroll: {
            flex: 1,
            width: '100%',
        },
        modalScrollContent: {
            flexGrow: 1,
            paddingHorizontal: 18,
            paddingTop: 14,
            paddingBottom: 40,
        },
        lyricsText: {
            fontSize: indic ? 18 : 16,
            lineHeight: indic ? 30 : 26,
            fontWeight: '500',
            color: colors.text,
            includeFontPadding: false,
        },
        lyricsSpacing: {
            marginTop: 14,
        },
    });
};

const getCachedStyles = (
    language: AartiLangCode,
    safeTheme: ThemeType,
): AartisStyles => {
    const key = `${safeTheme}:${language}`;
    const cached = STYLE_CACHE.get(key);
    if (cached) {
        STYLE_CACHE.delete(key);
        STYLE_CACHE.set(key, cached);
        return cached;
    }

    const created = createStyles(language, safeTheme);
    if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = STYLE_CACHE.keys().next().value;
        if (oldestKey !== undefined) {
            STYLE_CACHE.delete(oldestKey);
        }
    }
    STYLE_CACHE.set(key, created);
    return created;
};

const useAartisStyles = (
    language?: AartiLangCode | string,
    theme: ThemeType = 'light',
    lang?: AartiLangCode | string,
) => {
    const { i18n } = useTranslation();

    const safeTheme: ThemeType =
        theme && theme in Colors ? theme : 'light';

    const resolvedLang = normalizeStyleLang(
        lang || language || i18n.resolvedLanguage || i18n.language || 'hi',
    );

    return useMemo(
        () => getCachedStyles(resolvedLang, safeTheme),
        [resolvedLang, safeTheme],
    );
};

export default useAartisStyles;