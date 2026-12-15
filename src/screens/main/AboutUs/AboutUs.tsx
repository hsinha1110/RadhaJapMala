
import React, { memo, useCallback, useMemo } from 'react';

import {
    View,
    Text,
    Share,
    useColorScheme,
    Image,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

import { Colors, ThemeType } from '@/styles/colors';
import { SettingsScreenProps } from '@/navigation/types';

import { useAboutUsStyles } from '@/screens/main/AboutUs/styles';

import { ICONS } from '../Splash/Splash';

const PLAY_STORE_URL =
    'https://play.google.com/store/apps/details?id=com.radhanaamjap.counter';

const AboutUs: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();

    const systemScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

    const palette = Colors[activeTheme];

    const language =
        i18n.resolvedLanguage || i18n.language || 'hi';

    const styles = useAboutUsStyles(palette, language);

    const strings = useMemo(
        () => ({
            headerTitle: t('settings.aboutUs'),
            appName: t('about.appName'),
            taglineVersion: t('about.taglineVersion'),
            description: t('about.description'),
            shareButton: t('settings.shareApp'),
            shareTitle: t('about.shareTitle'),
        }),
        [t, language],
    );

    const handleShare = useCallback(async () => {
        try {
            await Share.share({
                title: strings.shareTitle,
                message: `${strings.taglineVersion}\n${PLAY_STORE_URL}`,
            });
        } catch {
            // Share dismissed or unavailable.
        }
    }, [strings.shareTitle, strings.taglineVersion]);

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={strings.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={() => navigation?.goBack?.()}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Image
                        source={ICONS.logo}
                        style={styles.logo}
                        resizeMode="cover"
                    />

                    <Text style={styles.title}>
                        {strings.appName}
                    </Text>

                    <Text style={styles.subtitle}>
                        {strings.taglineVersion}
                    </Text>

                    <Text style={styles.description}>
                        {strings.description}
                    </Text>

                    <PrimaryButton
                        title={strings.shareButton}
                        onPress={handleShare}
                        buttonStyle={styles.shareButton}
                    />
                </View>
            </View>
        </View>
    );
};

export default memo(AboutUs);
