import React, { memo, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemeType } from '@/styles/colors';
import { SadhanaSummaryCardProps } from '@/navigation/types';
import useSadhanaSummaryCardStyles from './styles';

const SadhanaSummaryCard: React.FC<SadhanaSummaryCardProps> = ({
    title,
    todayJapCount,
    completedMalas,
    streakDays,
    theme = 'light',
    onPress,
}) => {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language || 'hi';
    const styles = useSadhanaSummaryCardStyles(theme, language);

    const resolvedTitle = useMemo(() => {
        if (title) {
            return title;
        }
        return t('home.todaySadhanaSummary', {
            defaultValue:
                language.split('-')[0] === 'en'
                    ? "Today's Sadhana Glimpse"
                    : 'आज की साधना झलक',
        });
    }, [title, t, language]);
    const content = (
        <View style={styles.card}>
            <Text style={styles.title} numberOfLines={1}>
                {resolvedTitle}
            </Text>

            <View style={styles.row}>
                <View style={styles.item}>
                    <Text style={styles.value} numberOfLines={1}>
                        {todayJapCount}
                    </Text>
                    <Text style={styles.label} numberOfLines={1}>
                        {t('home.todayJap', { defaultValue: 'आज का जप' })}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.item}>
                    <Text style={styles.value} numberOfLines={1}>
                        {completedMalas}
                    </Text>
                    <Text style={styles.label} numberOfLines={1}>
                        {t('home.completedMalas', { defaultValue: 'पूर्ण माला' })}
                    </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.item}>
                    <Text style={styles.value} numberOfLines={1}>
                        {streakDays}
                    </Text>
                    <Text style={styles.label} numberOfLines={1}>
                        {t('home.streakDays', { defaultValue: 'लगातार दिन' })}
                    </Text>
                </View>
            </View>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
                {content}
            </TouchableOpacity>
        );
    }

    return content;
};

export default memo(SadhanaSummaryCard);