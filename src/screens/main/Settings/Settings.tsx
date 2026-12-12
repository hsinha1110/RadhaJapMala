import React, { memo, useMemo, useCallback, useState } from 'react';
import { View, ScrollView, useColorScheme, Share } from 'react-native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import SettingRowItem from '@/components/SettingRowItem/SettingRowItem';

import { ThemeType } from '@/styles/colors';
import { SettingRowKey, SettingsScreenProps } from '@/navigation/types';
import useSettingsStyles from './styles';
import LanguageSelectModal, {
    LanguageOptionItem,
} from '@/models/LanguageSelectModal/LanguageSelectModal';
import { setAppLanguage } from '@/utils/languageStorage';

const LANGUAGE_OPTIONS: ReadonlyArray<LanguageOptionItem> = [
    { code: 'hi', label: 'हिंदी', subtitle: 'Hindi' },
    { code: 'en', label: 'English', subtitle: 'English' },
    { code: 'mr', label: 'मराठी', subtitle: 'Marathi' },
    { code: 'gu', label: 'ગુજરાતી', subtitle: 'Gujarati' },
    { code: 'ta', label: 'தமிழ்', subtitle: 'Tamil' },
    { code: 'bn', label: 'বাংলা', subtitle: 'Bengali' },
];

const SettingsScreen: React.FC<
    SettingsScreenProps & { onChangeLanguage?: (code: string) => void }
> = ({
    navigation,
    theme: controlledTheme,
    onChangeLanguage,
    onPressSound,
    onPressVibration,
    onPressGoal,
    onPressBackup,
    onPressPrivacy,
    onPressShare,
}) => {
        const { t, i18n } = useTranslation();
        const systemScheme = useColorScheme();
        const [isLangModalVisible, setIsLangModalVisible] = useState(false);

        const activeTheme: ThemeType =
            controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');
        const language = i18n.resolvedLanguage || i18n.language || 'hi';
        const styles = useSettingsStyles(activeTheme, language);

        const handleSelectLanguage = useCallback(
            async (langCode: string) => {
                setIsLangModalVisible(false);
                await setAppLanguage(langCode);
                onChangeLanguage?.(langCode);
            },
            [onChangeLanguage],
        );

        const handleShareApp = useCallback(async () => {
            if (onPressShare) {
                onPressShare();
                return;
            }
            try {
                await Share.share({
                    message: t('settings.shareMessage', {
                        defaultValue:
                            'राधा नाम जप काउंटर — रोज़ाना नाम जप, मंत्र और आरती के लिए भक्ति ऐप।',
                    }),
                });
            } catch {
                // Share dismissed or unavailable
            }
        }, [onPressShare, t]);

        const currentLangLabel = useMemo(() => {
            const base = language.split('-')[0];
            const matched = LANGUAGE_OPTIONS.find(item => item.code === base);
            return matched?.label || language.toUpperCase();
        }, [language]);

        const menuRows: ReadonlyArray<{
            key: SettingRowKey;
            title: string;
            value?: string;
            onPress: () => void;
        }> = useMemo(
            () => [
                {
                    key: 'language',
                    title: t('settings.language', { defaultValue: 'भाषा' }),
                    value: currentLangLabel,
                    onPress: () => setIsLangModalVisible(true),
                },
                {
                    key: 'sound',
                    title: t('settings.sound', { defaultValue: 'ध्वनि' }),
                    onPress: () => onPressSound?.(),
                },
                {
                    key: 'vibration',
                    title: t('settings.japVibration', {
                        defaultValue: 'जप और वाइब्रेशन',
                    }),
                    onPress: () => onPressVibration?.(),
                },
                {
                    key: 'goal',
                    title: t('settings.japGoal', { defaultValue: 'जप लक्ष्य' }),
                    onPress: () => onPressGoal?.(),
                },
                {
                    key: 'backup',
                    title: t('settings.dataBackup', { defaultValue: 'डेटा बैकअप' }),
                    onPress: () => onPressBackup?.(),
                },
                {
                    key: 'privacy',
                    title: t('settings.privacyPolicy', { defaultValue: 'गोपनीयता नीति' }),
                    onPress: () => onPressPrivacy?.(),
                },
                {
                    key: 'about',
                    title: t('settings.aboutUs', { defaultValue: 'ऐप हमारा' }),
                    onPress: () => navigation?.navigate?.('AboutUs'),
                },
                {
                    key: 'share',
                    title: t('settings.shareApp', { defaultValue: 'ऐप साझा करें' }),
                    onPress: handleShareApp,
                },
            ],
            [
                t,
                currentLangLabel,
                navigation,
                onPressSound,
                onPressVibration,
                onPressGoal,
                onPressBackup,
                onPressPrivacy,
                handleShareApp,
            ],
        );

        const iconColor = styles.iconTint.color as string;
        const chevronColor = styles.chevronTint.color as string;

        return (
            <View style={styles.container}>
                <AppHeader
                    key={language}
                    variant="back"
                    title={t('settings.title', { defaultValue: 'सेटिंग्स' })}
                    gradientKey="settings"
                    theme={activeTheme}
                    language={language}
                    onBackPress={() => navigation?.goBack?.()}
                />

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.listCard}>
                        {menuRows.map((item, index) => (
                            <SettingRowItem
                                key={item.key}
                                rowKey={item.key}
                                title={item.title}
                                value={item.value}
                                showDivider={index < menuRows.length - 1}
                                iconColor={iconColor}
                                chevronColor={chevronColor}
                                onPress={item.onPress}
                                styles={styles}
                            />
                        ))}
                    </View>
                </ScrollView>

                <LanguageSelectModal
                    visible={isLangModalVisible}
                    title={t('settings.chooseLanguage', {
                        defaultValue: 'भाषा चुनें',
                    })}
                    options={LANGUAGE_OPTIONS}
                    selectedLanguage={language}
                    theme={activeTheme}
                    closeIconColor={chevronColor}
                    onSelect={handleSelectLanguage}
                    onClose={() => setIsLangModalVisible(false)}
                />
            </View>
        );
    };

export default memo(SettingsScreen);