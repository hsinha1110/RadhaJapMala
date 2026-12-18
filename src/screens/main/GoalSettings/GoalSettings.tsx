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

import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { SettingsScreenProps } from '@/navigation/types';
import {
    GoalSupportedLang,
    normalizeGoalLang,
    useGoalSettingsStyles,
} from '@/screens/main/GoalSettings/styles';

const GOAL_STORAGE_KEY = '@radha_naam_jap_daily_goal_v1';
const MALA_SIZE = 108;
const PRESET_GOALS = [108, 324, 540, 1080, 1188] as const;

interface PresetChipProps {
    goal: number;
    active: boolean;
    styles: ReturnType<typeof useGoalSettingsStyles>;
    onSelect: (goal: number) => void;
}

const PresetChip = memo<PresetChipProps>(({ goal, active, styles, onSelect }) => {
    const handlePress = useCallback(() => {
        onSelect(goal);
    }, [onSelect, goal]);

    return (
        <TouchableOpacity
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
                styles.chip,
                active ? styles.chipActive : styles.chipInactive,
            ]}
            onPress={handlePress}
        >
            <Text
                style={[
                    styles.chipText,
                    active ? styles.chipTextActive : styles.chipTextInactive,
                ]}
            >
                {goal}
            </Text>
        </TouchableOpacity>
    );
});

PresetChip.displayName = 'PresetChip';

const GoalSettings: React.FC<SettingsScreenProps> = ({
    navigation,
    theme: controlledTheme,
}) => {
    const { t, i18n } = useTranslation();
    const systemScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

    const palette: AppColors = useMemo(
        () => Colors[activeTheme] ?? Colors.light,
        [activeTheme],
    );

    const [language, setLanguage] = useState<GoalSupportedLang>(() =>
        normalizeGoalLang(i18n.resolvedLanguage || i18n.language),
    );

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            const next = normalizeGoalLang(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setLanguage(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n]);

    const styles = useGoalSettingsStyles(palette, language);

    const strings = useMemo(
        () => ({
            headerTitle: String(t('settings.japGoal', { lng: language })),
            currentGoal: String(t('settings.currentGoal', { lng: language })),
            malaUnit: String(t('settings.malaUnit', { lng: language })),
            perMalaSuffix: String(t('settings.perMalaSuffix', { lng: language })),
            saveGoal: String(t('settings.saveGoal', { lng: language })),
            goalSavedTitle: String(t('settings.goalSavedTitle', { lng: language })),
            goalSavedPrefix: String(t('settings.goalSavedPrefix', { lng: language })),
            goalSavedMiddle: String(t('settings.goalSavedMiddle', { lng: language })),
            goalSavedSuffix: String(t('settings.goalSavedSuffix', { lng: language })),
            saveError: String(t('common.error', { lng: language })),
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
                if (!isMounted || value === null) return;

                const parsed = Number(value);
                if (Number.isFinite(parsed) && parsed > 0) {
                    setSavedGoal(parsed);
                    setSelectedGoal(parsed);
                }
            } catch {
                // Storage read error
            }
        };

        void loadGoal();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSaveGoal = useCallback(async () => {
        if (saving || selectedGoal === savedGoal) return;

        setSaving(true);
        const approxMalasText = (selectedGoal / MALA_SIZE).toFixed(1);

        try {
            await AsyncStorage.setItem(GOAL_STORAGE_KEY, String(selectedGoal));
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

    const handleBackPress = useCallback(() => {
        navigation?.goBack?.();
    }, [navigation]);

    const approxMalas = useMemo(
        () => (selectedGoal / MALA_SIZE).toFixed(1),
        [selectedGoal],
    );

    const hasUnsavedChange = selectedGoal !== savedGoal;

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
                    <Text style={styles.label}>{strings.currentGoal}</Text>
                    <Text style={styles.bigCount}>{selectedGoal}</Text>
                    <Text style={styles.malaHint}>
                        ≈ {approxMalas} {strings.malaUnit} ({strings.perMalaSuffix})
                    </Text>

                    <View style={styles.presetGrid}>
                        {PRESET_GOALS.map(goal => (
                            <PresetChip
                                key={goal}
                                goal={goal}
                                active={selectedGoal === goal}
                                styles={styles}
                                onSelect={setSelectedGoal}
                            />
                        ))}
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

GoalSettings.displayName = 'GoalSettings';

export default memo(GoalSettings);