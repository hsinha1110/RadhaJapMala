
import React, {
    memo,
    useState,
    useCallback,
} from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    useColorScheme,
    Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

import { Colors, ThemeType } from '@/styles/colors';
import { SettingsScreenProps } from '@/navigation/types';

import { useDataBackupStyles } from '@/screens/main/DataBackup/styles';

const APP_STORAGE_PREFIXES = [
    '@radha_naam_jap',
    '@radhanaamjap',
];

const DataBackup: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();

    const systemScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

    const palette = Colors[activeTheme];

    const language = i18n.resolvedLanguage || i18n.language || 'hi';

    const styles = useDataBackupStyles(palette, language);

    const [lastVerified, setLastVerified] = useState<string | null>(null);
    const [isChecking, setIsChecking] = useState(false);

    const handleVerifyLocalStorage = useCallback(async () => {
        if (isChecking) return;

        setIsChecking(true);

        try {
            const allKeys = await AsyncStorage.getAllKeys();

            const appKeys = allKeys.filter(key =>
                APP_STORAGE_PREFIXES.some(prefix => key.startsWith(prefix)),
            );

            setLastVerified(new Date().toLocaleTimeString());

            Alert.alert(
                t('settings.backupVerifiedTitle'),
                t('settings.backupVerifiedMsg', {
                    count: appKeys.length,
                }),
            );
        } catch {
            Alert.alert(
                t('common.error'),
                t('settings.backupError'),
            );
        } finally {
            setIsChecking(false);
        }
    }, [isChecking, t]);

    const handleResetData = useCallback(() => {
        Alert.alert(
            t('settings.resetConfirmTitle'),
            t('settings.resetConfirmMsg'),
            [
                {
                    text: t('common.cancel'),
                    style: 'cancel',
                },
                {
                    text: t('settings.resetAction'),
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const allKeys = await AsyncStorage.getAllKeys();

                            const appKeys = allKeys.filter(key =>
                                APP_STORAGE_PREFIXES.some(prefix => key.startsWith(prefix)),
                            );

                            if (appKeys.length > 0) {
                                await Promise.all(
                                    appKeys.map(key => AsyncStorage.removeItem(key)),
                                );
                            }

                            setLastVerified(null);

                            Alert.alert(
                                t('settings.resetDoneTitle'),
                                t('settings.resetDoneMsg'),
                            );
                        } catch {
                            Alert.alert(
                                t('common.error'),
                                t('settings.backupError'),
                            );
                        }
                    },
                },
            ],
        );
    }, [t]);

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={t('settings.dataBackup')}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={() => navigation?.goBack?.()}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.title}>
                        {t('settings.localDeviceStorage')}
                    </Text>

                    <Text style={styles.desc}>
                        {t('settings.backupExplanation')}
                    </Text>

                    {lastVerified && (
                        <Text style={styles.verifiedText}>
                            {t('settings.lastChecked')} {lastVerified}
                        </Text>
                    )}

                    <PrimaryButton
                        title={t('settings.checkStorage')}
                        onPress={handleVerifyLocalStorage}
                        disabled={isChecking}
                        loading={isChecking}
                        buttonStyle={styles.primaryBtn}
                    />

                    <TouchableOpacity
                        style={styles.dangerBtn}
                        activeOpacity={0.75}
                        onPress={handleResetData}
                        accessibilityRole="button"
                    >
                        <Text style={styles.dangerBtnText}>
                            {t('settings.resetAppData')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default memo(DataBackup);
