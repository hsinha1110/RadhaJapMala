import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Image,
    Share,
    Text,
    useColorScheme,
    View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import { Colors, ThemeType } from '@/styles/colors';
import { SettingsScreenProps } from '@/navigation/types';
import { useAboutUsStyles } from '@/screens/main/AboutUs/styles';
import { ICONS } from '@/assets/icons/index';

const PLAY_STORE_URL =
    'https://play.google.com/store/apps/details?id=com.radhanaamjap.counter';
const APP_NAME_FALLBACK = 'Radha Naam Jap Counter';

interface AboutUsProps extends SettingsScreenProps {
    onPressShare?: () => void;
}

const AboutUs: React.FC<AboutUsProps> = ({
    navigation,
    theme: controlledTheme,
    onPressShare,
}) => {
    const { t, i18n } = useTranslation();
    const systemScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

    const palette = useMemo(
        () => Colors[activeTheme] ?? Colors.light,
        [activeTheme],
    );

    const [activeLng, setActiveLng] = useState<string>(
        () => i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        const syncLanguage = (lng?: string) => {
            const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
            setActiveLng(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', syncLanguage);
        return () => {
            i18n.off('languageChanged', syncLanguage);
        };
    }, [i18n]);

    const language = useMemo(
        () => (activeLng || 'hi').split(/[-_]/)[0].toLowerCase(),
        [activeLng],
    );

    const styles = useAboutUsStyles(palette, language);

    const strings = useMemo(() => {
        const tr = (key: string, defaultValue?: string): string =>
            String(
                t(key, {
                    lng: language,
                    ...(defaultValue !== undefined ? { defaultValue } : {}),
                }),
            );

        return {
            headerTitle: tr('settings.aboutUs'),
            appName: tr('about.appName', APP_NAME_FALLBACK),
            taglineVersion: tr('about.taglineVersion'),
            description: tr('about.description'),
            shareButton: tr('settings.shareApp'),
            shareTitle: tr('about.shareTitle', APP_NAME_FALLBACK),
            shareMessage: tr('settings.shareMessage', APP_NAME_FALLBACK),
        };
    }, [t, language]);

    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    const handleShare = useCallback(async () => {
        if (onPressShare) {
            onPressShare();
            return;
        }

        const bodyText = (
            strings.shareMessage ||
            strings.appName ||
            APP_NAME_FALLBACK
        ).trim();
        const fullShareMessage = `${bodyText}\n${PLAY_STORE_URL}`;

        try {
            await Share.share({
                title: strings.shareTitle || APP_NAME_FALLBACK,
                message: fullShareMessage,
                url: PLAY_STORE_URL,
            });
        } catch {
            // Share dismissed or unavailable.
        }
    }, [onPressShare, strings.appName, strings.shareMessage, strings.shareTitle]);

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={strings.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={handleBackPress}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Image
                        source={ICONS.logo}
                        style={styles.logo}
                        resizeMode="cover"
                    />

                    <Text style={styles.title}>{strings.appName}</Text>

                    <Text style={styles.subtitle}>{strings.taglineVersion}</Text>

                    <Text style={styles.description}>{strings.description}</Text>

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