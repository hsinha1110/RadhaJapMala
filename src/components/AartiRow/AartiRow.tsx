import React, { memo, useCallback, useMemo } from 'react';
import { Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
    AartiDataItem,
    AartiLangCode,
    LocalizedAartiText,
} from '@/components/AartiLyricsModal/AartiLyricsModal';
import { ThemeType } from '@/styles/colors';
import useAartiRowStyles from './styles';
import { AartiRowProps } from '@/navigation/types';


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

const AartiRow = memo<AartiRowProps>(
    ({ item, language, theme: controlledTheme, onSelect }) => {
        const { t } = useTranslation();
        const systemScheme = useColorScheme();
        const theme: ThemeType =
            controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

        const styles = useAartiRowStyles(language, theme);

        const title = useMemo(
            () =>
                getLocalizedText(item.title, language) ||
                t('aartiyaan.untitled', { lng: language, defaultValue: '' }),
            [item.title, language, t],
        );

        const subtitle = useMemo(
            () =>
                getLocalizedText(item.subtitle, language) ||
                t('aartiyaan.subtitleFallback', {
                    lng: language,
                    defaultValue: '',
                }),
            [item.subtitle, language, t],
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
                    <Text style={styles.cardTitle} numberOfLines={2}>
                        {title}
                    </Text>
                    {!!subtitle && (
                        <Text style={styles.cardSubtitle} numberOfLines={2}>
                            {subtitle}
                        </Text>
                    )}
                </View>
                <Text style={styles.cardChevron}>›</Text>
            </TouchableOpacity>
        );
    },
);

AartiRow.displayName = 'AartiRow';

export default AartiRow;