
import React, {
    memo,
    useState,
    useEffect,
    useCallback,
    useMemo,
    useRef,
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

import { Colors } from '@/styles/colors';
import type { AppColors, ThemeType } from '@/styles/colors';

import type { SettingsScreenProps } from '@/navigation/types';

import {
    normalizeGoalLang,
    useGoalSettingsStyles,
} from '@/screens/main/GoalSettings/styles';

const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';

const MALA_SIZE = 108;

const PRESET_GOALS = [108, 324, 540, 1080, 1188] as const;

interface PresetChipProps {
    goal: number;
    active: boolean;
    disabled?: boolean;
    styles: ReturnType<typeof useGoalSettingsStyles>;
    onSelect: (goal: number) => void;
}

const PresetChip = memo<PresetChipProps>(
    ({
        goal,
        active,
        disabled = false,
        styles,
        onSelect,
    }) => {
        const handlePress = useCallback(() => {
            onSelect(goal);
        }, [onSelect, goal]);

        return (
            <TouchableOpacity
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={String(goal)}
                accessibilityState={{
                    selected: active,
                    disabled,
                }}
                disabled={disabled}
                style={[
                    styles.chip,
                    active
                        ? styles.chipActive
                        : styles.chipInactive,
                    disabled && styles.chipDisabled,
                ]}
                onPress={handlePress}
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
    },
);

PresetChip.displayName = 'PresetChip';

const GoalSettings: React.FC<SettingsScreenProps> = ({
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
    const language = normalizeGoalLang(
        i18n.resolvedLanguage || i18n.language,
    );

    // Styles
    const styles = useGoalSettingsStyles(
        palette,
        language,
    );

    // Translations
    const strings = useMemo(
        () => ({
            headerTitle: String(
                t('settings.japGoal', { lng: language }),
            ),

            currentGoal: String(
                t('settings.currentGoal', { lng: language }),
            ),

            malaUnit: String(
                t('settings.malaUnit', { lng: language }),
            ),

            perMalaSuffix: String(
                t('settings.perMalaSuffix', { lng: language }),
            ),

            saveGoal: String(
                t('settings.saveGoal', { lng: language }),
            ),

            goalSavedTitle: String(
                t('settings.goalSavedTitle', { lng: language }),
            ),

            goalSavedPrefix: String(
                t('settings.goalSavedPrefix', { lng: language }),
            ),

            goalSavedMiddle: String(
                t('settings.goalSavedMiddle', { lng: language }),
            ),

            goalSavedSuffix: String(
                t('settings.goalSavedSuffix', { lng: language }),
            ),

            saveError: String(
                t('common.error', { lng: language }),
            ),
        }),
        [t, language],
    );

    // Goal state
    const [savedGoal, setSavedGoal] = useState<number>(
        MALA_SIZE,
    );

    const [selectedGoal, setSelectedGoal] = useState<number>(
        MALA_SIZE,
    );

    const [saving, setSaving] = useState(false);
    const [loadingGoal, setLoadingGoal] = useState(true);

    const isMountedRef = useRef(true);
    const savingRef = useRef(false);

    // Component lifecycle
    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // Load saved goal
    useEffect(() => {
        let isActive = true;

        const loadGoal = async () => {
            try {
                const value = await AsyncStorage.getItem(
                    GOAL_STORAGE_KEY,
                );

                if (!isActive || value === null) {
                    return;
                }

                const parsed = Number(value);

                if (
                    Number.isFinite(parsed) &&
                    Number.isInteger(parsed) &&
                    parsed > 0
                ) {
                    setSavedGoal(parsed);
                    setSelectedGoal(parsed);
                }
            } catch {
                // Keep the default goal if storage read fails.
            } finally {
                if (isActive) {
                    setLoadingGoal(false);
                }
            }
        };

        void loadGoal();

        return () => {
            isActive = false;
        };
    }, []);

    // Select preset goal
    const handleSelectGoal = useCallback(
        (goal: number) => {
            if (loadingGoal || savingRef.current) {
                return;
            }

            setSelectedGoal(goal);
        },
        [loadingGoal],
    );

    // Save goal
    const handleSaveGoal = useCallback(async () => {
        if (
            loadingGoal ||
            savingRef.current ||
            selectedGoal === savedGoal
        ) {
            return;
        }

        savingRef.current = true;
        setSaving(true);

        const approxMalasText = (
            selectedGoal / MALA_SIZE
        ).toFixed(1);

        try {
            await AsyncStorage.setItem(
                GOAL_STORAGE_KEY,
                String(selectedGoal),
            );

            if (!isMountedRef.current) {
                return;
            }

            setSavedGoal(selectedGoal);

            Alert.alert(
                strings.goalSavedTitle,
                `${strings.goalSavedPrefix}${selectedGoal}${strings.goalSavedMiddle}${approxMalasText}${strings.goalSavedSuffix}`,
            );
        } catch {
            if (isMountedRef.current) {
                Alert.alert(strings.saveError);
            }
        } finally {
            savingRef.current = false;

            if (isMountedRef.current) {
                setSaving(false);
            }
        }
    }, [
        loadingGoal,
        selectedGoal,
        savedGoal,
        strings,
    ]);

    // Back navigation
    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    // Derived values
    const approxMalas = useMemo(
        () => (selectedGoal / MALA_SIZE).toFixed(1),
        [selectedGoal],
    );

    const hasUnsavedChange =
        selectedGoal !== savedGoal;

    const isInteractionDisabled =
        loadingGoal || saving;

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={strings.headerTitle}
                gradientKey="settings"
                theme={activeTheme}
                language={language}
                onBackPress={handleBackPress}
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
                        ≈ {approxMalas} {strings.malaUnit} (
                        {strings.perMalaSuffix})
                    </Text>

                    <View style={styles.presetGrid}>
                        {PRESET_GOALS.map(goal => (
                            <PresetChip
                                key={goal}
                                goal={goal}
                                active={selectedGoal === goal}
                                disabled={isInteractionDisabled}
                                styles={styles}
                                onSelect={handleSelectGoal}
                            />
                        ))}
                    </View>
                </View>

                <PrimaryButton
                    title={strings.saveGoal}
                    loading={saving || loadingGoal}
                    disabled={
                        !hasUnsavedChange ||
                        isInteractionDisabled
                    }
                    onPress={handleSaveGoal}
                />
            </View>
        </View>
    );
};

GoalSettings.displayName = 'GoalSettings';

export default memo(GoalSettings);
