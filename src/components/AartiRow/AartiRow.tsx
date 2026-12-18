import React, { memo, useCallback, useMemo } from 'react';
import { Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemeType } from '@/styles/colors';
import useAartiRowStyles from './styles';
import { AartiRowProps } from '@/navigation/types';
import { AartiLangCode, LocalizedAartiText } from '@/components/AartiLyricsModal/AartiLyricsModalProps';

type AartiRowExtendedProps = AartiRowProps & {
    lang?: AartiLangCode | string;
};

const SUPPORTED_LANGS = new Set<AartiLangCode>(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

const normalizeRowLang = (lng?: string): AartiLangCode => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase() as AartiLangCode;
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const getLocalizedText = (
    content: Partial<LocalizedAartiText> | undefined,
    lang: AartiLangCode,
): string => {
    if (!content) {
        return '';
    }
    return (
        content[lang]?.trim() ||
        content.hi?.trim() ||
        content.en?.trim() ||
        ''
    );
};

const AartiRow = memo<AartiRowExtendedProps>(
    ({ item, language, lang, theme: controlledTheme, onSelect }) => {
        const { t, i18n } = useTranslation();
        const systemScheme = useColorScheme();
        const theme: ThemeType =
            controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

        const resolvedLang = useMemo(
            () =>
                normalizeRowLang(
                    lang ||
                    language ||
                    i18n.resolvedLanguage ||
                    i18n.language ||
                    'hi',
                ),
            [lang, language, i18n.resolvedLanguage, i18n.language],
        );

        const styles = useAartiRowStyles(resolvedLang, theme);

        const title = useMemo(
            () =>
                getLocalizedText(item.title, resolvedLang) ||
                t('aartiyaan.untitled', {
                    lng: resolvedLang,
                    defaultValue: '',
                }),
            [item.title, resolvedLang, t],
        );

        const subtitle = useMemo(
            () =>
                getLocalizedText(item.subtitle, resolvedLang) ||
                t('aartiyaan.subtitleFallback', {
                    lng: resolvedLang,
                    defaultValue: '',
                }),
            [item.subtitle, resolvedLang, t],
        );

        const handlePress = useCallback(() => {
            onSelect(item);
        }, [onSelect, item]);

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.8}
                onPress={handlePress}
                accessibilityRole="button"
                accessibilityLabel={title}
            >
                <View style={styles.cardTextWrap}>
                    <Text
                        style={styles.cardTitle}
                        numberOfLines={2}
                        allowFontScaling={false}
                    >
                        {title}
                    </Text>
                    {!!subtitle && (
                        <Text
                            style={styles.cardSubtitle}
                            numberOfLines={2}
                            allowFontScaling={false}
                        >
                            {subtitle}
                        </Text>
                    )}
                </View>
                <Text style={styles.cardChevron} allowFontScaling={false}>
                    ›
                </Text>
            </TouchableOpacity>
        );
    },
);

AartiRow.displayName = 'AartiRow';

export default AartiRow;