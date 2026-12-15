import React, { memo, useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    useColorScheme,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import AppHeader from '@/components/AppHeader/AppHeader';
import { Colors, ThemeType } from '@/styles/colors';
import { SettingsScreenProps } from '@/navigation/types';
import { usePrivacyPolicyStyles } from '@/screens/main/PrivacyPolicy/styles';

const PrivacyPolicy: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();
    const systemScheme = useColorScheme();
    const activeTheme: ThemeType =
        controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');
    const palette = Colors[activeTheme];
    const language = i18n.resolvedLanguage || i18n.language || 'hi';

    const styles = usePrivacyPolicyStyles(palette, language);

    const content = useMemo(
        () => ({
            headerTitle: t('settings.privacyPolicy'),
            heading: t('privacyPolicy.title'),
            point1: t('privacyPolicy.intro'),
            point2: t('privacyPolicy.dataCollectionDesc'),
            point3: t('privacyPolicy.permissionsDesc'),
        }),
        [t],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={content.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={() => navigation?.goBack?.()}
            />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.card}>
                    <Text style={styles.heading}>{content.heading}</Text>
                    <Text style={styles.paragraph}>{content.point1}</Text>
                    <Text style={styles.paragraph}>{content.point2}</Text>
                    <Text style={styles.paragraph}>{content.point3}</Text>
                </View>
            </ScrollView>
        </View>
    );
};

export default memo(PrivacyPolicy);