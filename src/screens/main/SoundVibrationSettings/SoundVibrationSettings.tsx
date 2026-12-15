
import React, {
    memo,
    useState,
    useEffect,
    useCallback,
    useMemo,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    Switch,
    useColorScheme,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

import { Colors, ThemeType } from '@/styles/colors';
import { SettingsScreenProps } from '@/navigation/types';

import { useSoundVibrationStyles } from '@/screens/main/SoundVibrationSettings/styles';
import { SoundVibrationPrefs } from '@/utils/soundVibrationPrefs';

const STORAGE_KEY = '@radha_naam_jap_sound_vibration_v2';

const DEFAULT_PREFS: SoundVibrationPrefs = {
    ttsEnabled: true,
    beadVibration: true,
    malaCompleteVibration: true,
    morningReminder: false,
    eveningReminder: false,
};

const SoundVibrationSettings: React.FC<SettingsScreenProps> = ({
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

    const styles = useSoundVibrationStyles(palette, language);

    const [prefs, setPrefs] =
        useState<SoundVibrationPrefs>(DEFAULT_PREFS);

    useEffect(() => {
        let isMounted = true;

        const loadPrefs = async () => {
            try {
                const raw = await AsyncStorage.getItem(STORAGE_KEY);

                if (!isMounted || !raw) {
                    return;
                }

                const parsed: unknown = JSON.parse(raw);

                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    const saved = parsed as Partial<SoundVibrationPrefs>;

                    setPrefs({
                        ...DEFAULT_PREFS,
                        ...saved,
                    });
                }
            } catch {
                // Ignore storage read or parsing errors.
            }
        };

        loadPrefs();

        return () => {
            isMounted = false;
        };
    }, []);

    const persistPrefs = useCallback(
        (next: SoundVibrationPrefs) => {
            AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(next),
            ).catch(() => {
                // Ignore storage write error.
            });
        },
        [],
    );

    const updatePref = useCallback(
        (key: keyof SoundVibrationPrefs, value: boolean) => {
            setPrefs(previous => {
                const next = {
                    ...previous,
                    [key]: value,
                };

                persistPrefs(next);

                return next;
            });
        },
        [persistPrefs],
    );

    const handleResetDefaults = useCallback(() => {
        setPrefs(DEFAULT_PREFS);
        persistPrefs(DEFAULT_PREFS);
    }, [persistPrefs]);

    const rows = useMemo<
        Array<{
            key: keyof SoundVibrationPrefs;
            title: string;
            subtitle: string;
        }>
    >(
        () => [
            {
                key: 'ttsEnabled',
                title: t('settings.ttsSound'),
                subtitle: t('settings.ttsDesc'),
            },
            {
                key: 'beadVibration',
                title: t('settings.beadVibration'),
                subtitle: t('settings.beadVibDesc'),
            },
            {
                key: 'malaCompleteVibration',
                title: t('settings.malaVibration'),
                subtitle: t('settings.malaVibDesc'),
            },
            {
                key: 'morningReminder',
                title: t('settings.morningReminder'),
                subtitle: t('settings.morningDesc'),
            },
            {
                key: 'eveningReminder',
                title: t('settings.eveningReminder'),
                subtitle: t('settings.eveningDesc'),
            },
        ],
        [t, language],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={t('settings.soundVibration')}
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
                    {rows.map((item, index) => {
                        const isEnabled = Boolean(prefs[item.key]);

                        return (
                            <View
                                key={item.key}
                                style={[
                                    styles.row,
                                    index < rows.length - 1 &&
                                        styles.rowDivider,
                                ]}
                            >
                                <View style={styles.textCol}>
                                    <Text style={styles.title}>
                                        {item.title}
                                    </Text>

                                    <Text style={styles.subtitle}>
                                        {item.subtitle}
                                    </Text>
                                </View>

                                <Switch
                                    value={isEnabled}
                                    onValueChange={value =>
                                        updatePref(item.key, value)
                                    }
                                    trackColor={{
                                        false: palette.gray400,
                                        true: palette.buttonPrimary,
                                    }}
                                    thumbColor={
                                        isEnabled
                                            ? palette.secondary
                                            : palette.surface
                                    }
                                />
                            </View>
                        );
                    })}
                </View>

                <PrimaryButton
                    title={t('settings.resetDefaults')}
                    onPress={handleResetDefaults}
                />
            </ScrollView>
        </View>
    );
};

export default memo(SoundVibrationSettings);
