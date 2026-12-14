import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AartiLangCode } from '@/components/AartiLyricsModal/AartiLyricsModal';
import { Colors, ThemeType } from '@/styles/colors';

const isIndicScript = (lang: AartiLangCode) =>
    lang === 'hi' ||
    lang === 'mr' ||
    lang === 'gu' ||
    lang === 'bn' ||
    lang === 'ta';

const useAartisStyles = (language: AartiLangCode, theme: ThemeType) => {
    return useMemo(() => {
        const palette = Colors[theme] ?? Colors.light;
        const isDarkTheme = theme === 'dark' || theme === 'purple';
        const indic = isIndicScript(language);

        return StyleSheet.create({
            // Screen & List Styles
            container: {
                flex: 1,
                backgroundColor: palette.white,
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
                backgroundColor: palette.cardBg,
                borderWidth: 1,
                borderColor: palette.cardBorder,
                borderRadius: 16,
                paddingHorizontal: 16,
                paddingVertical: 14,
            },
            cardTextWrap: {
                flex: 1,
                paddingRight: 12,
            },
            cardTitle: {
                fontSize: indic ? 18 : 17,
                lineHeight: indic ? 26 : 23,
                fontWeight: '700',
                color: isDarkTheme ? palette.secondary : palette.primary,
            },
            cardSubtitle: {
                fontSize: indic ? 14 : 13,
                lineHeight: indic ? 21 : 19,
                fontWeight: '500',
                color: palette.textSecondary,
                marginTop: 3,
            },
            cardChevron: {
                fontSize: 24,
                lineHeight: 26,
                fontWeight: '600',
                color: palette.iconPrimary,
            },

            // Modal Styles
            modalBackdrop: {
                flex: 1,
                justifyContent: 'flex-end',
                backgroundColor: palette.blackOpacity60,
            },
            modalSheet: {
                maxHeight: '100%',
                minHeight: '100%',
                backgroundColor: palette.surface,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                borderTopWidth: 1.5,
                borderColor: palette.cardBorder,
                overflow: 'hidden',
            },
            modalHeader: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: palette.inputBorder,
                backgroundColor: palette.cardBg,
                gap: 10,
            },
            modalTitle: {
                flex: 1,
                fontSize: indic ? 18 : 17,
                lineHeight: indic ? 25 : 22,
                fontWeight: '700',
                color: isDarkTheme ? palette.secondary : palette.primary,
            },
            controlsRow: {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
            },
            closeBtn: {
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 10,
                backgroundColor: palette.accent,
                borderWidth: 1,
                borderColor: palette.cardBorder,
            },
            closeBtnText: {
                fontSize: 13,
                lineHeight: 16,
                fontWeight: '700',
                color: palette.textPrimary,
            },
            modalScroll: {
                flex: 1,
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
                color: palette.text,
            },
            lyricsSpacing: {
                marginTop: 14,
            },
        });
    }, [language, theme]);
};

export default useAartisStyles;