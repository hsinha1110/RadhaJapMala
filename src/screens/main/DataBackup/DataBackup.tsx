import React, {
    memo,
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    Alert,
    Share,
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

const BACKUP_FORMAT_VERSION = 1;
const PACKAGE_NAME = 'com.radhanaamjap.counter';

interface BackupPayload {
    app: string;
    version: number;
    exportedAt: string;
    entries: Record<string, string>;
}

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

    const palette = Colors[activeTheme];
    const language = i18n.resolvedLanguage || i18n.language || 'hi';
    const styles = useDataBackupStyles(palette, language);

    const [lastVerified, setLastVerified] = useState<string | null>(null);
    const [lastBackupJson, setLastBackupJson] = useState<string | null>(null);
    const [isChecking, setIsChecking] = useState<boolean>(false);
    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [isRestoring, setIsRestoring] = useState<boolean>(false);

    const isBusy = isChecking || isExporting || isRestoring;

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
                t('settings.backupVerifiedTitle', {
                    defaultValue: 'Storage Verified',
                }),
                t('settings.backupVerifiedMsg', {
                    count: appKeys.length,
                    defaultValue: `${appKeys.length} local storage keys found on device.`,
                }),
            );
        } catch {
            Alert.alert(
                t('common.error', { defaultValue: 'Error' }),
                t('settings.backupError', {
                    defaultValue: 'Could not verify local storage.',
                }),
            );
        } finally {
            setIsChecking(false);
        }
    }, [isBusy, getAppKeys, t]);

    const handleExportBackup = useCallback(async () => {
        if (isBusy) {
            return;
        }
        setIsExporting(true);
        try {
            const appKeys = await getAppKeys();
            if (appKeys.length === 0) {
                Alert.alert(
                    t('settings.backupEmptyTitle', {
                        defaultValue: 'No Backup Data',
                    }),
                    t('settings.backupEmptyMsg', {
                        defaultValue: 'No saved jap or settings data found to export.',
                    }),
                );
                return;
            }

            const pairs = await Promise.all(
                appKeys.map(
                    async key => [key, await AsyncStorage.getItem(key)] as const,
                ),
            );

            const entries: Record<string, string> = {};
            for (const [key, value] of pairs) {
                if (typeof value === 'string') {
                    entries[key] = value;
                }
            }

            const payload: BackupPayload = {
                app: PACKAGE_NAME,
                version: BACKUP_FORMAT_VERSION,
                exportedAt: new Date().toISOString(),
                entries,
            };

            const serialized = JSON.stringify(payload, null, 2);
            setLastBackupJson(serialized);
            setLastVerified(new Date().toLocaleTimeString());

            await Share.share({
                title: 'Radha Naam Jap Backup',
                message: serialized,
            });
        } catch {
            Alert.alert(
                t('common.error', { defaultValue: 'Error' }),
                t('settings.backupError', {
                    defaultValue: 'Could not export backup data.',
                }),
            );
        } finally {
            setIsExporting(false);
        }
    }, [isBusy, getAppKeys, t]);

    const applyRestorePayload = useCallback(
        async (rawJson: string) => {
            setIsRestoring(true);
            try {
                const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
                const rawEntries =
                    parsed && typeof parsed.entries === 'object' && parsed.entries !== null
                        ? parsed.entries
                        : (parsed as Record<string, unknown>);

                const validPairs: Array<[string, string]> = [];
                for (const [key, value] of Object.entries(rawEntries)) {
                    if (isAppStorageKey(key) && typeof value === 'string') {
                        validPairs.push([key, value]);
                    }
                }

                if (validPairs.length === 0) {
                    Alert.alert(
                        t('common.error', { defaultValue: 'Error' }),
                        t('settings.restoreInvalidMsg', {
                            defaultValue: 'No valid app backup keys found in backup data.',
                        }),
                    );
                    return;
                }

                await Promise.all(
                    validPairs.map(([key, value]) =>
                        AsyncStorage.setItem(key, value),
                    ),
                );
                setLastVerified(new Date().toLocaleTimeString());

                Alert.alert(
                    t('settings.restoreDoneTitle', {
                        defaultValue: 'Backup Restored',
                    }),
                    t('settings.restoreDoneMsg', {
                        count: validPairs.length,
                        defaultValue: `${validPairs.length} items restored to device storage.`,
                    }),
                );
            } catch {
                Alert.alert(
                    t('common.error', { defaultValue: 'Error' }),
                    t('settings.restoreInvalidMsg', {
                        defaultValue: 'Invalid backup JSON format.',
                    }),
                );
            } finally {
                setIsRestoring(false);
            }
        },
        [t],
    );

    const handleRestoreBackup = useCallback(() => {
        if (isBusy) {
            return;
        }
        if (!lastBackupJson) {
            Alert.alert(
                t('settings.restoreUnavailableTitle', {
                    defaultValue: 'Restore Backup',
                }),
                t('settings.restoreUnavailableMsg', {
                    defaultValue:
                        'Export a backup first in this session to restore from local backup data.',
                }),
            );
            return;
        }

        Alert.alert(
            t('settings.restoreConfirmTitle', {
                defaultValue: 'Restore Local Backup?',
            }),
            t('settings.restoreConfirmMsg', {
                defaultValue:
                    'This will overwrite current local jap progress and settings with the exported backup.',
            }),
            [
                {
                    text: t('common.cancel', { defaultValue: 'Cancel' }),
                    style: 'cancel',
                },
                {
                    text: t('settings.restoreAction', { defaultValue: 'Restore' }),
                    onPress: () => {
                        void applyRestorePayload(lastBackupJson);
                    },
                },
            ],
        );
    }, [isBusy, lastBackupJson, applyRestorePayload, t]);

    const handleResetData = useCallback(() => {
        if (isBusy) {
            return;
        }
        Alert.alert(
            t('settings.resetConfirmTitle', { defaultValue: 'Reset App Data?' }),
            t('settings.resetConfirmMsg', {
                defaultValue:
                    'All local jap counts, goals, and settings stored on this device will be cleared.',
            }),
            [
                {
                    text: t('common.cancel', { defaultValue: 'Cancel' }),
                    style: 'cancel',
                },
                {
                    text: t('settings.resetAction', { defaultValue: 'Reset' }),
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const appKeys = await getAppKeys();
                            if (appKeys.length > 0) {
                                await Promise.all(
                                    appKeys.map(key => AsyncStorage.removeItem(key)),
                                );
                            }
                            setLastVerified(null);
                            setLastBackupJson(null);

                            Alert.alert(
                                t('settings.resetDoneTitle', {
                                    defaultValue: 'Data Reset',
                                }),
                                t('settings.resetDoneMsg', {
                                    defaultValue: 'Local app data has been reset.',
                                }),
                            );
                        } catch {
                            Alert.alert(
                                t('common.error', { defaultValue: 'Error' }),
                                t('settings.backupError', {
                                    defaultValue: 'Could not reset local data.',
                                }),
                            );
                        }
                    },
                },
            ],
        );
    }, [isBusy, getAppKeys, t]);

    const exportLabel = useMemo(
        () =>
            t('settings.exportBackup', {
                defaultValue: 'Export Backup',
            }),
        [t],
    );

    const restoreLabel = useMemo(
        () =>
            t('settings.restoreBackup', {
                defaultValue: 'Restore Backup',
            }),
        [t],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={t('settings.dataBackup', { defaultValue: 'Data Backup' })}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={() => navigation?.goBack?.()}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.title}>
                        {t('settings.localDeviceStorage', {
                            defaultValue: 'Local Device Storage',
                        })}
                    </Text>

                    <Text style={styles.desc}>
                        {t('settings.backupExplanation', {
                            defaultValue:
                                'Your jap progress and preferences are saved locally on this device. Export a backup before resetting or switching devices.',
                        })}
                    </Text>

                    {lastVerified && (
                        <Text style={styles.verifiedText}>
                            {t('settings.lastChecked', {
                                defaultValue: 'Last checked:',
                            })}{' '}
                            {lastVerified}
                        </Text>
                    )}

                    <PrimaryButton
                        title={t('settings.checkStorage', {
                            defaultValue: 'Check Storage',
                        })}
                        onPress={handleVerifyLocalStorage}
                        disabled={isBusy}
                        loading={isChecking}
                        buttonStyle={styles.primaryBtn}
                    />

                    <PrimaryButton
                        title={exportLabel}
                        onPress={handleExportBackup}
                        disabled={isBusy}
                        loading={isExporting}
                        buttonStyle={styles.primaryBtn}
                    />

                    <PrimaryButton
                        title={restoreLabel}
                        onPress={handleRestoreBackup}
                        disabled={isBusy || !lastBackupJson}
                        loading={isRestoring}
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
                            {t('settings.resetAppData', {
                                defaultValue: 'Reset App Data',
                            })}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default memo(DataBackup);