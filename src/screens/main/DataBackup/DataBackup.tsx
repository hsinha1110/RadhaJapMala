
import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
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
import { Colors } from '@/styles/colors';
import type { ThemeType } from '@/styles/colors';
import type { SettingsScreenProps } from '@/navigation/types';
import { useDataBackupStyles } from '@/screens/main/DataBackup/styles';

const APP_STORAGE_PREFIXES = [
    '@radha_naam_jap',
    '@radhanaamjap',
] as const;

export type SupportedLanguage =
    | 'hi'
    | 'en'
    | 'bn'
    | 'ta'
    | 'gu'
    | 'mr';

const SUPPORTED_LANGUAGES = new Set<SupportedLanguage>([
    'hi',
    'en',
    'bn',
    'ta',
    'gu',
    'mr',
]);

const normalizeLanguage = (lng?: string): SupportedLanguage => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .trim()
        .toLowerCase();

    return SUPPORTED_LANGUAGES.has(base as SupportedLanguage)
        ? (base as SupportedLanguage)
        : 'hi';
};

const isAppStorageKey = (key: string): boolean =>
    APP_STORAGE_PREFIXES.some(prefix => key.startsWith(prefix));

const DataBackup = ({
    navigation,
    theme: controlledTheme,
}: SettingsScreenProps) => {
    const { t, i18n } = useTranslation();
    const systemScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ??
        (systemScheme === 'dark' ? 'dark' : 'light');

    const palette = Colors[activeTheme] ?? Colors.light;

    const currentLang = normalizeLanguage(
        i18n.resolvedLanguage || i18n.language,
    );

    const styles = useDataBackupStyles(palette, currentLang);

    const strings = useMemo(() => {
        const tr = (
            key: string,
            params?: Record<string, string | number>,
        ): string =>
            String(t(key, { lng: currentLang, ...params }));

        return {
            headerTitle: tr('settings.dataBackup'),
            localStorageTitle: tr('settings.localDeviceStorage'),
            explanation: tr('settings.backupExplanation'),
            lastChecked: tr('settings.lastChecked'),
            checkStorage: tr('settings.checkStorage'),
            resetAppData: tr('settings.resetAppData'),
            verifiedTitle: tr('settings.backupVerifiedTitle'),
            errorTitle: tr('common.error'),
            backupError: tr('settings.backupError'),
            resetConfirmTitle: tr('settings.resetConfirmTitle'),
            resetConfirmMsg: tr('settings.resetConfirmMsg'),
            cancel: tr('common.cancel'),
            resetAction: tr('settings.resetAction'),
            resetDoneTitle: tr('settings.resetDoneTitle'),
            resetDoneMsg: tr('settings.resetDoneMsg'),
            formatVerifiedMsg: (count: number) =>
                tr('settings.backupVerifiedMsg', { count }),
        };
    }, [t, currentLang]);

    const [lastVerified, setLastVerified] = useState<string | null>(null);
    const [isChecking, setIsChecking] = useState(false);
    const [isResetting, setIsResetting] = useState(false);

    const busyRef = useRef(false);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const isBusy = isChecking || isResetting;

    const getAppKeys = useCallback(async (): Promise<string[]> => {
        const allKeys = await AsyncStorage.getAllKeys();

        return allKeys.filter(isAppStorageKey);
    }, []);

    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    const handleVerifyLocalStorage = useCallback(async () => {
        if (busyRef.current) {
            return;
        }

        busyRef.current = true;
        setIsChecking(true);

        try {
            const appKeys = await getAppKeys();

            if (!isMountedRef.current) {
                return;
            }

            setLastVerified(new Date().toLocaleTimeString());

            Alert.alert(
                strings.verifiedTitle,
                strings.formatVerifiedMsg(appKeys.length),
            );
        } catch {
            if (isMountedRef.current) {
                Alert.alert(
                    strings.errorTitle,
                    strings.backupError,
                );
            }
        } finally {
            busyRef.current = false;

            if (isMountedRef.current) {
                setIsChecking(false);
            }
        }
    }, [getAppKeys, strings]);

    const handleResetData = useCallback(() => {
        if (busyRef.current) {
            return;
        }

        Alert.alert(
            strings.resetConfirmTitle,
            strings.resetConfirmMsg,
            [
                {
                    text: strings.cancel,
                    style: 'cancel',
                },
                {
                    text: strings.resetAction,
                    style: 'destructive',
                    onPress: async () => {
                        if (busyRef.current) {
                            return;
                        }

                        busyRef.current = true;
                        setIsResetting(true);

                        try {
                            const appKeys = await getAppKeys();

                            if (appKeys.length > 0) {
                                await Promise.all(
                                    appKeys.map(key => AsyncStorage.removeItem(key)),
                                );
                            }
                            if (!isMountedRef.current) {
                                return;
                            }

                            setLastVerified(null);

                            Alert.alert(
                                strings.resetDoneTitle,
                                strings.resetDoneMsg,
                            );
                        } catch {
                            if (isMountedRef.current) {
                                Alert.alert(
                                    strings.errorTitle,
                                    strings.backupError,
                                );
                            }
                        } finally {
                            busyRef.current = false;

                            if (isMountedRef.current) {
                                setIsResetting(false);
                            }
                        }
                    },
                },
            ],
        );
    }, [getAppKeys, strings]);

    const verifiedLabel = lastVerified
        ? `${strings.lastChecked} ${lastVerified}`
        : null;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={strings.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={currentLang}
                onBackPress={handleBackPress}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.title}>
                        {strings.localStorageTitle}
                    </Text>

                    <Text style={styles.desc}>
                        {strings.explanation}
                    </Text>

                    {verifiedLabel !== null && (
                        <Text style={styles.verifiedText}>
                            {verifiedLabel}
                        </Text>
                    )}

                    <PrimaryButton
                        title={strings.checkStorage}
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
                        accessibilityState={{ disabled: isBusy }}
                    >
                        <Text style={styles.dangerBtnText}>
                            {strings.resetAppData}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default memo(DataBackup);
