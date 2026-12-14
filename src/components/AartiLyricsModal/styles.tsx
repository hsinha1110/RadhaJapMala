import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModal';
import { AppColors, Colors, ThemeType } from '@/styles/colors';

const isIndicScript = (lang: AartiLangCode) =>
    ['hi', 'mr', 'gu', 'bn', 'ta'].includes(lang);

const useAartisStyles = (
    language: AartiLangCode,
    theme: ThemeType,
) => {
    return useMemo(() => {
        const colors = Colors[theme] as AppColors;
        const indic = isIndicScript(language);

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
                borderColor: colors.gray700,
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
            },
            cardSubtitle: {
                fontSize: indic ? 14 : 13,
                lineHeight: indic ? 21 : 19,
                fontWeight: '500',
                color: colors.textSecondary,
                marginTop: 3,
            },
            cardChevron: {
                fontSize: 24,
                lineHeight: 26,
                fontWeight: '600',
                color: colors.iconPrimary,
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
            closeBtnText: {
                fontSize: 13,
                lineHeight: indic ? 18 : 16,
                fontWeight: '700',
                color: colors.white,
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
            },
            lyricsSpacing: {
                marginTop: 14,
            },
        });
    }, [language, theme]);
};

export default useAartisStyles;