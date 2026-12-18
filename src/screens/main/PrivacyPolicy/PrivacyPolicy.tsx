
import React, {
    memo,
    useCallback,
    useMemo,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    useColorScheme,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';

import { Colors } from '@/styles/colors';
import type {
    AppColors,
    ThemeType,
} from '@/styles/colors';

import type { SettingsScreenProps } from '@/navigation/types';

import { usePrivacyPolicyStyles } from '@/screens/main/PrivacyPolicy/styles';

const PrivacyPolicy: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();

    const systemScheme = useColorScheme();

    // Theme
    const activeTheme: ThemeType =
        controlledTheme ??
        (systemScheme === 'dark' ? 'dark' : 'light');

    const palette: AppColors = useMemo(
        () => Colors[activeTheme] ?? Colors.light,
        [activeTheme],
    );

    // Language
    const language =
        i18n.resolvedLanguage ||
        i18n.language ||
        'hi';

    // Styles
    const styles = usePrivacyPolicyStyles(
        palette,
        language,
    );

    // Translated content
    const content = useMemo(
        () => ({
            headerTitle: String(t('settings.privacyPolicy')),
            heading: String(t('privacyPolicy.title')),
            point1: String(t('privacyPolicy.intro')),
            point2: String(t('privacyPolicy.dataCollectionDesc')),
            point3: String(t('privacyPolicy.permissionsDesc')),
        }),
        [t, language],
    );

    // Back navigation
    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={content.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={handleBackPress}
            />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.card}>
                    <Text style={styles.heading}>
                        {content.heading}
                    </Text>

                    <Text style={styles.paragraph}>
                        {content.point1}
                    </Text>

                    <Text style={styles.paragraph}>
                        {content.point2}
                    </Text>

                    <Text style={styles.paragraph}>
                        {content.point3}
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
};

PrivacyPolicy.displayName = 'PrivacyPolicy';

export default memo(PrivacyPolicy);
