
import React, {
    memo,
    useState,
    useCallback,
    useMemo,
    useRef,
} from 'react';

import {
    View,
    Text,
    ScrollView,
    Switch,
    Vibration,
    useColorScheme,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

import { Colors } from '@/styles/colors';
import type {
    AppColors,
    ThemeType,
} from '@/styles/colors';

import type { SettingsScreenProps } from '@/navigation/types';

import {
    useSoundVibrationStyles,
} from '@/screens/main/SoundVibrationSettings/styles';

import type {
    SoundVibrationPrefs,
} from '@/utils/soundVibrationPrefs';

const STORAGE_KEY =
    '@radha_naam_jap_sound_vibration_v2';

const DEFAULT_PREFS: SoundVibrationPrefs = {
    ttsEnabled: true,
    beadVibration: true,
    malaCompleteVibration: true,
    morningReminder: false,
    eveningReminder: false,
};

type PreferenceKey = keyof SoundVibrationPrefs;

interface PreferenceRow {
    key: PreferenceKey;
    title: string;
    subtitle: string;
}

const normalizeLanguage = (language?: string): string =>
    (language || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

const parsePreferences = (
    value: unknown,
): SoundVibrationPrefs | null => {
    if (
        !value ||
        typeof value !== 'object' ||
        Array.isArray(value)
    ) {
        return null;
    }

    const saved = value as Partial<SoundVibrationPrefs>;

    const result = { ...DEFAULT_PREFS };

    (
        Object.keys(DEFAULT_PREFS) as PreferenceKey[]
    ).forEach(key => {
        if (typeof saved[key] === 'boolean') {
            result[key] = saved[key] as never;
        }
    });

    return result;
};

const SoundVibrationSettings: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();

    const systemScheme = useColorScheme();

    // Theme
    const activeTheme: ThemeType =
        controlledTheme ??
        (systemScheme === 'dark' ? 'dark' : 'light');

    const palette: AppColors = useMemo(
        () => Colors[activeTheme] ?? Colors.light,
        [activeTheme],
    );

    // Language
    const language = normalizeLanguage(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );

    // Styles
    const styles = useSoundVibrationStyles(
        palette,
        language,
    );

    // Preferences
    const [prefs, setPrefs] =
        useState<SoundVibrationPrefs>(DEFAULT_PREFS);

    const prefsRef = useRef<SoundVibrationPrefs>(
        DEFAULT_PREFS,
    );

    // Prevent stale storage reads from replacing newer changes.
    const revisionRef = useRef(0);

    // Serialize storage writes.
    const writeQueueRef = useRef<Promise<void>>(
        Promise.resolve(),
    );

    // Update both state and ref together.
    const applyPreferences = useCallback(
        (next: SoundVibrationPrefs) => {
            prefsRef.current = next;
            setPrefs(next);
        },
        [],
    );

    // Persist preferences in order.
    const persistPrefs = useCallback(
        (next: SoundVibrationPrefs) => {
            writeQueueRef.current = writeQueueRef.current
                .catch(() => undefined)
                .then(async () => {
                    await AsyncStorage.setItem(
                        STORAGE_KEY,
                        JSON.stringify(next),
                    );
                });

            return writeQueueRef.current;
        },
        [],
    );

    // Load latest preferences whenever screen gets focus.
    useFocusEffect(
        useCallback(() => {
            let isActive = true;

            const loadPrefs = async () => {
                const currentRevision = revisionRef.current;

                try {
                    // Wait for pending writes before reading.
                    await writeQueueRef.current;

                    const raw = await AsyncStorage.getItem(
                        STORAGE_KEY,
                    );

                    if (!isActive) {
                        return;
                    }

                    // A newer toggle was changed while loading.
                    if (
                        currentRevision !== revisionRef.current
                    ) {
                        return;
                    }

                    if (!raw) {
                        return;
                    }

                    const parsed: unknown = JSON.parse(raw);

                    const saved = parsePreferences(parsed);

                    if (saved) {
                        applyPreferences(saved);
                    }
                } catch {
                    // Preserve existing preferences on read error.
                }
            };

            void loadPrefs();

            return () => {
                isActive = false;
            };
        }, [applyPreferences]),
    );

    // Update one preference.
    const updatePref = useCallback(
        (
            key: PreferenceKey,
            value: boolean,
        ) => {
            const next: SoundVibrationPrefs = {
                ...prefsRef.current,
                [key]: value,
            };

            revisionRef.current += 1;

            applyPreferences(next);

            void persistPrefs(next).catch(() => {
                // Keep current in-memory preference if storage fails.
            });

            // Instant vibration feedback.
            if (key === 'beadVibration' && value) {
                Vibration.vibrate(40);
            } else if (
                key === 'malaCompleteVibration' &&
                value
            ) {
                Vibration.vibrate([0, 300, 100, 300]);
            }
        },
        [applyPreferences, persistPrefs],
    );

    // Reset all preferences.
    const handleResetDefaults = useCallback(() => {
        revisionRef.current += 1;

        applyPreferences(DEFAULT_PREFS);

        void persistPrefs(DEFAULT_PREFS).catch(() => {
            // Keep defaults in memory if storage fails.
        });
    }, [applyPreferences, persistPrefs]);

    // Back navigation.
    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    // Translated preference rows.
    const rows = useMemo<PreferenceRow[]>(
        () => [
            {
                key: 'ttsEnabled',
                title: String(
                    t('settings.ttsSound', {
                        lng: language,
                        defaultValue: 'TTS ध्वनि',
                    }),
                ),
                subtitle: String(
                    t('settings.ttsDesc', {
                        lng: language,
                        defaultValue: 'हर जप पर नाम बोलें',
                    }),
                ),
            },
            {
                key: 'beadVibration',
                title: String(
                    t('settings.beadVibration', {
                        lng: language,
                        defaultValue: 'मोती वाइब्रेशन',
                    }),
                ),
                subtitle: String(
                    t('settings.beadVibDesc', {
                        lng: language,
                        defaultValue: 'हर टैप पर हल्का कंपन',
                    }),
                ),
            },
            {
                key: 'malaCompleteVibration',
                title: String(
                    t('settings.malaCompleteVibration', {
                        lng: language,
                        defaultValue: 'माला पूरी होने पर वाइब्रेशन',
                    }),
                ),
                subtitle: String(
                    t('settings.malaCompleteVibrationDesc', {
                        lng: language,
                        defaultValue: '108 जप पूरे होने पर कंपन',
                    }),
                ),
            },
            {
                key: 'morningReminder',
                title: String(
                    t('settings.morningReminder', {
                        lng: language,
                        defaultValue: 'सुबह का रिमाइंडर',
                    }),
                ),
                subtitle: String(
                    t('settings.morningReminderDesc', {
                        lng: language,
                        defaultValue: 'सुबह जप की याद दिलाएं',
                    }),
                ),
            },
            {
                key: 'eveningReminder',
                title: String(
                    t('settings.eveningReminder', {
                        lng: language,
                        defaultValue: 'शाम का रिमाइंडर',
                    }),
                ),
                subtitle: String(
                    t('settings.eveningReminderDesc', {
                        lng: language,
                        defaultValue: 'शाम जप की याद दिलाएं',
                    }),
                ),
            },
        ],
        [t, language],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={String(
                    t('settings.soundVibration', {
                        lng: language,
                        defaultValue: 'जप और वाइब्रेशन',
                    }),
                )}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={handleBackPress}
            />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.card}>
                    {rows.map((item, index) => {
                        const isEnabled = prefs[item.key];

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
                                    accessibilityLabel={item.title}
                                    accessibilityHint={item.subtitle}
                                />
                            </View>
                        );
                    })}
                </View>

                <PrimaryButton
                    title={String(
                        t('settings.resetDefaults', {
                            lng: language,
                            defaultValue: 'डिफ़ॉल्ट रीसेट करें',
                        }),
                    )}
                    onPress={handleResetDefaults}
                />
            </ScrollView>
        </View>
    );
};

SoundVibrationSettings.displayName =
    'SoundVibrationSettings';

export default memo(SoundVibrationSettings);
