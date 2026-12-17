import React, { memo, useCallback, useMemo, useState } from 'react';
import {
    Alert,
    Linking,
    ScrollView,
    Share,
    useColorScheme,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import SettingRowItem from '@/components/SettingRowItem/SettingRowItem';
import LanguageSelectModal, {
    LanguageOptionItem,
} from '@/models/LanguageSelectModal/LanguageSelectModal';
import { SettingRowKey, SettingsScreenProps } from '@/navigation/types';
import { ThemeType } from '@/styles/colors';
import { setAppLanguage } from '@/utils/languageStorage';
import useSettingsStyles from './styles';

export const APP_LANGUAGE_STORAGE_KEY = '@radha_naam_jap_app_language_v1';

const PLAY_STORE_URL =
    'https://play.google.com/store/apps/details?id=com.radhanaamjap.counter';
const PRIVACY_POLICY_URL =
    'https://sites.google.com/view/radha-naam-jap-privacy';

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
                const cleanCode = langCode.split('-')[0].trim().toLowerCase() || 'hi';
                setIsLangModalVisible(false);
                try {
                    await setAppLanguage(cleanCode);
                    await AsyncStorage.setItem(APP_LANGUAGE_STORAGE_KEY, cleanCode);
                    await i18n.changeLanguage(cleanCode);
                    onChangeLanguage?.(cleanCode);
                } catch {
                    Alert.alert(
                        t('common.error', { lng: language, defaultValue: 'त्रुटि' }),
                        t('settings.languageError', {
                            lng: language,
                            defaultValue: 'भाषा बदलने में समस्या आई।',
                        }),
                    );
                }
            },
            [i18n, language, onChangeLanguage, t],
        );

        const navigateOrAlert = useCallback(
            (
                routeName: string,
                fallbackTitle: string,
                fallbackMessage: string,
            ) => {
                if (navigation?.navigate) {
                    try {
                        navigation.navigate(routeName as never);
                        return;
                    } catch (err) {
                        if (__DEV__) {
                            console.warn(
                                `[SettingsScreen] Failed to navigate to "${routeName}":`,
                                err,
                            );
                        }
                    }
                }

                Alert.alert(fallbackTitle, fallbackMessage);
            },
            [navigation],
        );

        const handleSoundPress = useCallback(() => {
            if (onPressSound) {
                onPressSound();
                return;
            }
            navigateOrAlert(
                'SoundVibrationSettings',
                t('settings.sound', { lng: language, defaultValue: 'ध्वनि' }),
                t('settings.soundInfo', {
                    lng: language,
                    defaultValue: 'जप ध्वनि और TTS सेटिंग्स जल्द उपलब्ध होंगी।',
                }),
            );
        }, [language, navigateOrAlert, onPressSound, t]);

        const handleVibrationPress = useCallback(() => {
            if (onPressVibration) {
                onPressVibration();
                return;
            }
            navigateOrAlert(
                'SoundVibrationSettings',
                t('settings.japVibration', {
                    lng: language,
                    defaultValue: 'जप और वाइब्रेशन',
                }),
                t('settings.vibrationInfo', {
                    lng: language,
                    defaultValue: 'माला वाइब्रेशन सेटिंग्स जल्द उपलब्ध होंगी।',
                }),
            );
        }, [language, navigateOrAlert, onPressVibration, t]);

        const handleGoalPress = useCallback(() => {
            if (onPressGoal) {
                onPressGoal();
                return;
            }
            navigateOrAlert(
                'GoalSettings',
                t('settings.japGoal', { lng: language, defaultValue: 'जप लक्ष्य' }),
                t('settings.goalInfo', {
                    lng: language,
                    defaultValue: 'दैनिक जप लक्ष्य सेटिंग्स जल्द उपलब्ध होंगी।',
                }),
            );
        }, [language, navigateOrAlert, onPressGoal, t]);

        const handleBackupPress = useCallback(() => {
            if (onPressBackup) {
                onPressBackup();
                return;
            }
            navigateOrAlert(
                'DataBackup',
                t('settings.dataBackup', { lng: language, defaultValue: 'डेटा बैकअप' }),
                t('settings.backupInfo', {
                    lng: language,
                    defaultValue:
                        'आपका जप डेटा डिवाइस स्टोरेज में सुरक्षित रूप से सहेजा जा रहा है।',
                }),
            );
        }, [language, navigateOrAlert, onPressBackup, t]);

        const handlePrivacyPress = useCallback(async () => {
            if (onPressPrivacy) {
                onPressPrivacy();
                return;
            }

            if (navigation?.navigate) {
                try {
                    navigation.navigate('PrivacyPolicy' as never);
                    return;
                } catch {
                    // URL / Alert fallback below
                }
            }

            try {
                const supported = await Linking.canOpenURL(PRIVACY_POLICY_URL);
                if (supported) {
                    await Linking.openURL(PRIVACY_POLICY_URL);
                    return;
                }
            } catch {
                // Fallback alert below
            }

            Alert.alert(
                t('settings.privacyPolicy', {
                    lng: language,
                    defaultValue: 'गोपनीयता नीति',
                }),
                t('settings.privacyInfo', {
                    lng: language,
                    defaultValue:
                        'यह ऐप आपका व्यक्तिगत डेटा सर्वर पर नहीं भेजता। सभी जप रिकॉर्ड आपके डिवाइस में रहते हैं।',
                }),
            );
        }, [language, navigation, onPressPrivacy, t]);

        const handleAboutPress = useCallback(() => {
            navigateOrAlert(
                'AboutUs',
                t('settings.aboutUs', { lng: language, defaultValue: 'ऐप हमारा' }),
                t('settings.aboutInfo', {
                    lng: language,
                    defaultValue:
                        'राधा नाम जप काउंटर — रोज़ाना नाम जप और साधना के लिए सरल ऐप।',
                }),
            );
        }, [language, navigateOrAlert, t]);

        const handleShareApp = useCallback(async () => {
            if (onPressShare) {
                onPressShare();
                return;
            }

            const shareTitle = String(
                t('about.shareTitle', {
                    lng: language,
                    defaultValue: 'Radha Bhakti — Radha Naam Jap: Digital Mala',
                }),
            );
            const shareMessage = String(
                t('settings.shareMessage', {
                    lng: language,
                    defaultValue:
                        'राधा नाम जप काउंटर — रोज़ाना नाम जप, मंत्र और आरती के लिए भक्ति ऐप।',
                }),
            );

            try {
                const result = await Share.share({
                    title: shareTitle,
                    message: `${shareMessage}\n${PLAY_STORE_URL}`,
                    url: PLAY_STORE_URL,
                });

                if (result.action === Share.sharedAction) {
                    // Shared successfully
                }
            } catch {
                // Share dismissed or unavailable.
            }
        }, [language, onPressShare, t]);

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
                    title: t('settings.language', { lng: language, defaultValue: 'भाषा' }),
                    value: currentLangLabel,
                    onPress: () => setIsLangModalVisible(true),
                },
                {
                    key: 'sound',
                    title: t('settings.sound', { lng: language, defaultValue: 'ध्वनि' }),
                    onPress: handleSoundPress,
                },
                {
                    key: 'vibration',
                    title: t('settings.japVibration', {
                        lng: language,
                        defaultValue: 'जप और वाइब्रेशन',
                    }),
                    onPress: handleVibrationPress,
                },
                {
                    key: 'goal',
                    title: t('settings.japGoal', {
                        lng: language,
                        defaultValue: 'जप लक्ष्य',
                    }),
                    onPress: handleGoalPress,
                },
                {
                    key: 'backup',
                    title: t('settings.dataBackup', {
                        lng: language,
                        defaultValue: 'डेटा बैकअप',
                    }),
                    onPress: handleBackupPress,
                },
                {
                    key: 'privacy',
                    title: t('settings.privacyPolicy', {
                        lng: language,
                        defaultValue: 'गोपनीयता नीति',
                    }),
                    onPress: handlePrivacyPress,
                },
                {
                    key: 'about',
                    title: t('settings.aboutUs', {
                        lng: language,
                        defaultValue: 'ऐप हमारा',
                    }),
                    onPress: handleAboutPress,
                },
                {
                    key: 'share',
                    title: t('settings.shareApp', {
                        lng: language,
                        defaultValue: 'ऐप साझा करें',
                    }),
                    onPress: handleShareApp,
                },
            ],
            [
                currentLangLabel,
                handleAboutPress,
                handleBackupPress,
                handleGoalPress,
                handlePrivacyPress,
                handleShareApp,
                handleSoundPress,
                handleVibrationPress,
                language,
                t,
            ],
        );

        const iconColor = styles.iconTint.color as string;
        const chevronColor = styles.chevronTint.color as string;

        return (
            <View style={styles.container}>
                <AppHeader
                    key={language}
                    variant="back"
                    title={t('settings.title', { lng: language, defaultValue: 'सेटिंग्स' })}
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
                        lng: language,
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