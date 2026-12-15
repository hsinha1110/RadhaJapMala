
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
import { useGoalSettingsStyles } from '@/screens/main/GoalSettings/styles';

const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';
const MALA_SIZE = 108;

const PRESET_GOALS = [108, 324, 540, 1080, 1188];

const GoalSettings: React.FC<SettingsScreenProps> = ({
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

    const styles = useGoalSettingsStyles(palette, language);

    const strings = useMemo(
        () => ({
            headerTitle: t('settings.japGoal'),
            currentGoal: t('settings.currentGoal'),
            malaUnit: t('settings.malaUnit'),
            perMalaSuffix: t('settings.perMalaSuffix'),
            saveGoal: t('settings.saveGoal'),
            goalSavedTitle: t('settings.goalSavedTitle'),
            goalSavedPrefix: t('settings.goalSavedPrefix'),
            goalSavedMiddle: t('settings.goalSavedMiddle'),
            goalSavedSuffix: t('settings.goalSavedSuffix'),
            saveError: t('common.error'),
        }),
        [t, language],
    );

    const [savedGoal, setSavedGoal] = useState<number>(MALA_SIZE);
    const [selectedGoal, setSelectedGoal] = useState<number>(MALA_SIZE);
    const [saving, setSaving] = useState<boolean>(false);

    useEffect(() => {
        let isMounted = true;

        const loadGoal = async () => {
            try {
                const value = await AsyncStorage.getItem(GOAL_STORAGE_KEY);

                if (!isMounted || value === null) {
                    return;
                }

                const parsed = Number(value);

                if (Number.isFinite(parsed) && parsed > 0) {
                    setSavedGoal(parsed);
                    setSelectedGoal(parsed);
                }
            } catch {
                // Storage read error
            }
        };

        loadGoal();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSaveGoal = useCallback(async () => {
        if (saving || selectedGoal === savedGoal) {
            return;
        }

        setSaving(true);

        const approxMalasText = (
            selectedGoal / MALA_SIZE
        ).toFixed(1);

        try {
            await AsyncStorage.setItem(
                GOAL_STORAGE_KEY,
                String(selectedGoal),
            );

            setSavedGoal(selectedGoal);

            Alert.alert(
                strings.goalSavedTitle,
                `${strings.goalSavedPrefix}${selectedGoal}${strings.goalSavedMiddle}${approxMalasText}${strings.goalSavedSuffix}`,
            );
        } catch {
            Alert.alert(strings.saveError);
        } finally {
            setSaving(false);
        }
    }, [saving, selectedGoal, savedGoal, strings]);

    const approxMalas = (
        selectedGoal / MALA_SIZE
    ).toFixed(1);

    const hasUnsavedChange = selectedGoal !== savedGoal;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={strings.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={() => navigation?.goBack?.()}
            />

            <View style={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.label}>
                        {strings.currentGoal}
                    </Text>

                    <Text style={styles.bigCount}>
                        {selectedGoal}
                    </Text>

                    <Text style={styles.malaHint}>
                        ≈ {approxMalas} {strings.malaUnit} ({strings.perMalaSuffix})
                    </Text>

                    <View style={styles.presetGrid}>
                        {PRESET_GOALS.map(goal => {
                            const active = selectedGoal === goal;

                            return (
                                <TouchableOpacity
                                    key={goal}
                                    activeOpacity={0.75}
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected: active,
                                    }}
                                    style={[
                                        styles.chip,
                                        active
                                            ? styles.chipActive
                                            : styles.chipInactive,
                                    ]}
                                    onPress={() => setSelectedGoal(goal)}
                                >
                                    <Text
                                        style={[
                                            styles.chipText,
                                            active
                                                ? styles.chipTextActive
                                                : styles.chipTextInactive,
                                        ]}
                                    >
                                        {goal}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <PrimaryButton
                    title={strings.saveGoal}
                    loading={saving}
                    disabled={!hasUnsavedChange || saving}
                    onPress={handleSaveGoal}
                />
            </View>
        </View>
    );
};

export default memo(GoalSettings);
