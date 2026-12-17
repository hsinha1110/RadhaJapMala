import React, {
    memo,
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    Alert,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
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

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'ta' | 'gu' | 'mr';

const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
    'hi',
    'en',
    'bn',
    'ta',
    'gu',
    'mr',
];

const normalizeLanguage = (lng?: string): SupportedLanguage => {
    const base = (lng || 'hi').toLowerCase().split(/[-_]/)[0];
    if (SUPPORTED_LANGUAGES.includes(base as SupportedLanguage)) {
        return base as SupportedLanguage;
    }
    return 'hi';
};

const isAppStorageKey = (key: string): boolean =>
    APP_STORAGE_PREFIXES.some(prefix => key.startsWith(prefix));

const DataBackup: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();
    const systemScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

    const palette = Colors[activeTheme] ?? Colors.light;

    const currentLang = useMemo(
        () => normalizeLanguage(i18n.resolvedLanguage || i18n.language),
        [i18n.resolvedLanguage, i18n.language],
    );

    const styles = useDataBackupStyles(palette, currentLang);

    const tr = useCallback(
        (key: string, params?: Record<string, string | number>): string =>
            String(t(key, { lng: currentLang, ...params })),
        [t, currentLang],
    );

    const [lastVerified, setLastVerified] = useState<string | null>(null);
    const [isChecking, setIsChecking] = useState<boolean>(false);
    const [isResetting, setIsResetting] = useState<boolean>(false);

    const isBusy = isChecking || isResetting;

    const getAppKeys = useCallback(async (): Promise<string[]> => {
        const allKeys = await AsyncStorage.getAllKeys();
        return allKeys.filter(isAppStorageKey);
    }, []);

    const handleVerifyLocalStorage = useCallback(async () => {
        if (isBusy) {
            return;
        }
        setIsChecking(true);
        try {
            const appKeys = await getAppKeys();
            setLastVerified(new Date().toLocaleTimeString());

            Alert.alert(
                tr('settings.backupVerifiedTitle'),
                tr('settings.backupVerifiedMsg', { count: appKeys.length }),
            );
        } catch {
            Alert.alert(tr('common.error'), tr('settings.backupError'));
        } finally {
            setIsChecking(false);
        }
    }, [isBusy, getAppKeys, tr]);

    const handleResetData = useCallback(() => {
        if (isBusy) {
            return;
        }
        Alert.alert(
            tr('settings.resetConfirmTitle'),
            tr('settings.resetConfirmMsg'),
            [
                {
                    text: tr('common.cancel'),
                    style: 'cancel',
                },
                {
                    text: tr('settings.resetAction'),
                    style: 'destructive',
                    onPress: async () => {
                        setIsResetting(true);
                        try {
                            const appKeys = await getAppKeys();
                            if (appKeys.length > 0) {
                                await Promise.all(
                                    appKeys.map(key => AsyncStorage.removeItem(key)),
                                );
                            }
                            setLastVerified(null);

                            Alert.alert(
                                tr('settings.resetDoneTitle'),
                                tr('settings.resetDoneMsg'),
                            );
                        } catch {
                            Alert.alert(tr('common.error'), tr('settings.backupError'));
                        } finally {
                            setIsResetting(false);
                        }
                    },
                },
            ],
        );
    }, [isBusy, getAppKeys, tr]);

    return (
        <View style={styles.container}>
            <AppHeader
                key={currentLang}
                variant="back"
                title={tr('settings.dataBackup')}
                gradientKey="settings"
                theme={activeTheme}
                language={currentLang}
                onBackPress={() => navigation?.goBack?.()}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.title}>{tr('settings.localDeviceStorage')}</Text>

                    <Text style={styles.desc}>{tr('settings.backupExplanation')}</Text>

                    {lastVerified && (
                        <Text style={styles.verifiedText}>
                            {tr('settings.lastChecked')} {lastVerified}
                        </Text>
                    )}

                    <PrimaryButton
                        title={tr('settings.checkStorage')}
                        onPress={handleVerifyLocalStorage}
                        disabled={isBusy}
                        loading={isChecking}
                        buttonStyle={styles.primaryBtn}
                    />

                    <TouchableOpacity
                        style={styles.dangerBtn}
                        activeOpacity={0.75}
                        disabled={isBusy}
                        onPress={handleResetData}
                        accessibilityRole="button"
                    >
                        <Text style={styles.dangerBtnText}>
                            {tr('settings.resetAppData')}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default memo(DataBackup);