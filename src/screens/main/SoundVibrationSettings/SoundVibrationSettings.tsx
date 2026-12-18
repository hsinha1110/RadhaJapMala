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

    const language = i18n.resolvedLanguage || i18n.language || 'hi';

    const styles = useSoundVibrationStyles(palette, language);

    const [prefs, setPrefs] = useState<SoundVibrationPrefs>(DEFAULT_PREFS);
    const prefsRef = useRef<SoundVibrationPrefs>(DEFAULT_PREFS);
    prefsRef.current = prefs;

    const loadPrefs = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return;
            }

            const parsed: unknown = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                const saved = parsed as Partial<SoundVibrationPrefs>;
                const merged: SoundVibrationPrefs = {
                    ...DEFAULT_PREFS,
                    ...saved,
                };
                prefsRef.current = merged;
                setPrefs(merged);
            }
        } catch {
            // Ignore storage read or parsing errors.
        }
    }, []);

    // Screen par wapas aate hi latest prefs sync (JapCounter / MalaMode ke toggles ke saath)
    useFocusEffect(
        useCallback(() => {
            void loadPrefs();
        }, [loadPrefs]),
    );

    const persistPrefs = useCallback((next: SoundVibrationPrefs) => {
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
            // Ignore storage write error.
        });
    }, []);

    const updatePref = useCallback(
        (key: keyof SoundVibrationPrefs, value: boolean) => {
            const next: SoundVibrationPrefs = {
                ...prefsRef.current,
                [key]: value,
            };

            prefsRef.current = next;
            setPrefs(next);
            persistPrefs(next);

            // Instant feedback jab user toggle ON kare
            if (key === 'beadVibration' && value) {
                Vibration.vibrate(40);
            } else if (key === 'malaCompleteVibration' && value) {
                Vibration.vibrate([0, 300, 100, 300]);
            }
        },
        [persistPrefs],
    );

    const handleResetDefaults = useCallback(() => {
        prefsRef.current = DEFAULT_PREFS;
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
                title: t('settings.ttsSound', {
                    lng: language,
                    defaultValue: 'TTS ध्वनि',
                }),
                subtitle: t('settings.ttsDesc', {
                    lng: language,
                    defaultValue: 'हर जप पर नाम बोलें',
                }),
            },
            {
                key: 'beadVibration',
                title: t('settings.beadVibration', {
                    lng: language,
                    defaultValue: 'मोती वाइब्रेशन',
                }),
                subtitle: t('settings.beadVibDesc', {
                    lng: language,
                    defaultValue: 'हर टैप पर हल्का कंपन',
                }),
            },

        ],
        [t, language],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={t('settings.soundVibration', {
                    lng: language,
                    defaultValue: 'जप और वाइब्रेशन',
                })}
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
                    title={t('settings.resetDefaults', {
                        lng: language,
                        defaultValue: 'डिफ़ॉल्ट रीसेट करें',
                    })}
                    onPress={handleResetDefaults}
                />
            </ScrollView>
        </View>
    );
};

export default memo(SoundVibrationSettings);