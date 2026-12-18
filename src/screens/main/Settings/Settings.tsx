
import React, {
    memo,
    useCallback,
    useMemo,
    useState,
} from 'react';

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

import LanguageSelectModal from '@/models/LanguageSelectModal/LanguageSelectModal';
import type { LanguageOptionItem } from '@/models/LanguageSelectModal/LanguageSelectModal';

import type {
    SettingRowKey,
    SettingsScreenProps,
} from '@/navigation/types';

import type { ThemeType } from '@/styles/colors';

import { setAppLanguage } from '@/utils/languageStorage';

import useSettingsStyles from './styles';

export const APP_LANGUAGE_STORAGE_KEY =
    '@radha_naam_jap_app_language_v1';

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

const normalizeLangCode = (language?: string): string =>
    (language || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

type MenuRow = {
    key: SettingRowKey;
    title: string;
    value?: string;
    onPress: () => void;
};

const SettingsScreen: React.FC<
    SettingsScreenProps & {
        onChangeLanguage?: (code: string) => void;
    }
> = ({
    navigation,
    theme: controlledTheme,
    onChangeLanguage,
    onPressVibration,
    onPressGoal,
    onPressBackup,
    onPressPrivacy,
    onPressShare,
}) => {
    const { t, i18n } = useTranslation();

    const systemScheme = useColorScheme();

    const [isLangModalVisible, setIsLangModalVisible] =
        useState(false);

    // Theme
    const activeTheme: ThemeType =
        controlledTheme ??
        (systemScheme === 'dark' ? 'dark' : 'light');

    // Language
    const language = normalizeLangCode(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );

    // Styles
    const styles = useSettingsStyles(
        activeTheme,
        language,
    );

    // Back navigation
    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    // Open language modal
    const handleOpenLanguageModal = useCallback(() => {
        setIsLangModalVisible(true);
    }, []);

    // Close language modal
    const handleCloseLanguageModal = useCallback(() => {
        setIsLangModalVisible(false);
    }, []);

    // Change application language
    const handleSelectLanguage = useCallback(
        async (langCode: string) => {
            const cleanCode = normalizeLangCode(langCode);

            if (cleanCode === language) {
                setIsLangModalVisible(false);
                return;
            }

            setIsLangModalVisible(false);

            try {
                await setAppLanguage(cleanCode);

                await AsyncStorage.setItem(
                    APP_LANGUAGE_STORAGE_KEY,
                    cleanCode,
                );

                await i18n.changeLanguage(cleanCode);

                onChangeLanguage?.(cleanCode);
            } catch {
                Alert.alert(
                    String(
                        t('common.error', {
                            lng: language,
                            defaultValue: 'त्रुटि',
                        }),
                    ),
                    String(
                        t('settings.languageError', {
                            lng: language,
                            defaultValue:
                                'भाषा बदलने में समस्या आई।',
                        }),
                    ),
                );
            }
        },
        [i18n, language, onChangeLanguage, t],
    );

    // Navigation fallback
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
                } catch (error) {
                    if (__DEV__) {
                        console.warn(
                            `[SettingsScreen] Navigation failed for "${routeName}":`,
                            error,
                        );
                    }
                }
            }

            Alert.alert(
                fallbackTitle,
                fallbackMessage,
            );
        },
        [navigation],
    );

    // Vibration settings
    const handleVibrationPress = useCallback(() => {
        if (onPressVibration) {
            onPressVibration();
            return;
        }

        navigateOrAlert(
            'SoundVibrationSettings',
            String(
                t('settings.japVibration', {
                    lng: language,
                    defaultValue: 'जप और वाइब्रेशन',
                }),
            ),
            String(
                t('settings.vibrationInfo', {
                    lng: language,
                    defaultValue:
                        'माला वाइब्रेशन सेटिंग्स जल्द उपलब्ध होंगी।',
                }),
            ),
        );
    }, [
        language,
        navigateOrAlert,
        onPressVibration,
        t,
    ]);

    // Goal settings
    const handleGoalPress = useCallback(() => {
        if (onPressGoal) {
            onPressGoal();
            return;
        }

        navigateOrAlert(
            'GoalSettings',
            String(
                t('settings.japGoal', {
                    lng: language,
                    defaultValue: 'जप लक्ष्य',
                }),
            ),
            String(
                t('settings.goalInfo', {
                    lng: language,
                    defaultValue:
                        'दैनिक जप लक्ष्य सेटिंग्स जल्द उपलब्ध होंगी।',
                }),
            ),
        );
    }, [
        language,
        navigateOrAlert,
        onPressGoal,
        t,
    ]);

    // Backup settings
    const handleBackupPress = useCallback(() => {
        if (onPressBackup) {
            onPressBackup();
            return;
        }

        navigateOrAlert(
            'DataBackup',
            String(
                t('settings.dataBackup', {
                    lng: language,
                    defaultValue: 'डेटा बैकअप',
                }),
            ),
            String(
                t('settings.backupInfo', {
                    lng: language,
                    defaultValue:
                        'आपका जप डेटा डिवाइस स्टोरेज में सुरक्षित रूप से सहेजा जा रहा है।',
                }),
            ),
        );
    }, [
        language,
        navigateOrAlert,
        onPressBackup,
        t,
    ]);

    // Privacy policy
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
                // Continue with external URL fallback.
            }
        }

        try {
            const supported = await Linking.canOpenURL(
                PRIVACY_POLICY_URL,
            );

            if (supported) {
                await Linking.openURL(PRIVACY_POLICY_URL);
                return;
            }
        } catch {
            // Continue with alert fallback.
        }

        Alert.alert(
            String(
                t('settings.privacyPolicy', {
                    lng: language,
                    defaultValue: 'गोपनीयता नीति',
                }),
            ),
            String(
                t('settings.privacyInfo', {
                    lng: language,
                    defaultValue:
                        'यह ऐप आपका व्यक्तिगत डेटा सर्वर पर नहीं भेजता। सभी जप रिकॉर्ड आपके डिवाइस में रहते हैं।',
                }),
            ),
        );
    }, [
        language,
        navigation,
        onPressPrivacy,
        t,
    ]);

    // About screen
    const handleAboutPress = useCallback(() => {
        navigateOrAlert(
            'AboutUs',
            String(
                t('settings.aboutUs', {
                    lng: language,
                    defaultValue: 'ऐप हमारा',
                }),
            ),
            String(
                t('settings.aboutInfo', {
                    lng: language,
                    defaultValue:
                        'राधा नाम जप काउंटर — रोज़ाना नाम जप और साधना के लिए सरल ऐप।',
                }),
            ),
        );
    }, [language, navigateOrAlert, t]);

    // Share app
    const handleShareApp = useCallback(async () => {
        if (onPressShare) {
            onPressShare();
            return;
        }

        const shareTitle = String(
            t('about.shareTitle', {
                lng: language,
                defaultValue: 'Radha Naam Jap Counter',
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
            await Share.share({
                title: shareTitle,
                message: `${shareMessage}\n${PLAY_STORE_URL}`,
                url: PLAY_STORE_URL,
            });
        } catch {
            // Share action failed or was unavailable.
        }
    }, [language, onPressShare, t]);

    // Current language label
    const currentLangLabel = useMemo(() => {
        const base = normalizeLangCode(language);

        const matched = LANGUAGE_OPTIONS.find(
            item => item.code === base,
        );

        return matched?.label || language.toUpperCase();
    }, [language]);

    // Menu rows
    const menuRows: ReadonlyArray<MenuRow> = useMemo(
        () => [
            {
                key: 'language',
                title: String(
                    t('settings.language', {
                        lng: language,
                        defaultValue: 'भाषा',
                    }),
                ),
                value: currentLangLabel,
                onPress: handleOpenLanguageModal,
            },
            {
                key: 'vibration',
                title: String(
                    t('settings.japVibration', {
                        lng: language,
                        defaultValue: 'जप और वाइब्रेशन',
                    }),
                ),
                onPress: handleVibrationPress,
            },
            {
                key: 'goal',
                title: String(
                    t('settings.japGoal', {
                        lng: language,
                        defaultValue: 'जप लक्ष्य',
                    }),
                ),
                onPress: handleGoalPress,
            },
            {
                key: 'backup',
                title: String(
                    t('settings.dataBackup', {
                        lng: language,
                        defaultValue: 'डेटा बैकअप',
                    }),
                ),
                onPress: handleBackupPress,
            },
            {
                key: 'privacy',
                title: String(
                    t('settings.privacyPolicy', {
                        lng: language,
                        defaultValue: 'गोपनीयता नीति',
                    }),
                ),
                onPress: handlePrivacyPress,
            },
            {
                key: 'about',
                title: String(
                    t('settings.aboutUs', {
                        lng: language,
                        defaultValue: 'ऐप हमारा',
                    }),
                ),
                onPress: handleAboutPress,
            },
            {
                key: 'share',
                title: String(
                    t('settings.shareApp', {
                        lng: language,
                        defaultValue: 'ऐप साझा करें',
                    }),
                ),
                onPress: handleShareApp,
            },
        ],
        [
            currentLangLabel,
            handleOpenLanguageModal,
            handleVibrationPress,
            handleGoalPress,
            handleBackupPress,
            handlePrivacyPress,
            handleAboutPress,
            handleShareApp,
            language,
            t,
        ],
    );

    // Icon colors
    const iconColor = styles.iconTint.color as string;
    const chevronColor = styles.chevronTint.color as string;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={String(
                    t('settings.title', {
                        lng: language,
                        defaultValue: 'सेटिंग्स',
                    }),
                )}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={handleBackPress}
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
                            showDivider={
                                index < menuRows.length - 1
                            }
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
                title={String(
                    t('settings.chooseLanguage', {
                        lng: language,
                        defaultValue: 'भाषा चुनें',
                    }),
                )}
                options={LANGUAGE_OPTIONS}
                selectedLanguage={language}
                theme={activeTheme}
                closeIconColor={chevronColor}
                onSelect={handleSelectLanguage}
                onClose={handleCloseLanguageModal}
            />
        </View>
    );
};

SettingsScreen.displayName = 'SettingsScreen';

export default memo(SettingsScreen);
