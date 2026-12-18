import React, { memo, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import MalaActionIcon from '@/components/MalaActionIcon/MalaActionIcon';
import { MalaControlsRowProps } from '@/components/MalaControlsRow/MalaControlRowProps';

const ACTIVE_OPACITY = 0.82;
const SOUND_ICON_SIZE = 20;
const VIBRATION_ICON_SIZE = 20;
const RESET_ICON_SIZE = 19;

const SUPPORTED_LANGS = new Set(['hi', 'en', 'bn', 'mr', 'gu', 'ta']);

const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const MalaControlsRow: React.FC<MalaControlsRowProps> = ({
    soundEnabled,
    vibrationEnabled,
    isResetDisabled,
    soundLabel,
    vibrationLabel,
    resetLabel,
    palette,
    styles,
    lang,
    onToggleSound,
    onToggleVibration,
    onReset,
}) => {
    const { i18n } = useTranslation();

    const resolvedLang = useMemo(
        () =>
            normalizeLang(
                lang || i18n.resolvedLanguage || i18n.language || 'hi',
            ),
        [lang, i18n.resolvedLanguage, i18n.language],
    );

    const soundCardStyle = useMemo(
        () =>
            soundEnabled
                ? [styles.toggleCard, styles.toggleCardActive]
                : styles.toggleCard,
        [styles.toggleCard, styles.toggleCardActive, soundEnabled],
    );

    const soundBadgeStyle = useMemo(
        () =>
            soundEnabled
                ? [styles.toggleIconBadge, styles.toggleIconBadgeActive]
                : styles.toggleIconBadge,
        [styles.toggleIconBadge, styles.toggleIconBadgeActive, soundEnabled],
    );

    const vibrationCardStyle = useMemo(
        () =>
            vibrationEnabled
                ? [styles.toggleCard, styles.toggleCardActive]
                : styles.toggleCard,
        [styles.toggleCard, styles.toggleCardActive, vibrationEnabled],
    );

    const vibrationBadgeStyle = useMemo(
        () =>
            vibrationEnabled
                ? [styles.toggleIconBadge, styles.toggleIconBadgeActive]
                : styles.toggleIconBadge,
        [
            styles.toggleIconBadge,
            styles.toggleIconBadgeActive,
            vibrationEnabled,
        ],
    );

    const soundAccessibilityState = useMemo(
        () => ({ selected: soundEnabled }),
        [soundEnabled],
    );

    const vibrationAccessibilityState = useMemo(
        () => ({ selected: vibrationEnabled }),
        [vibrationEnabled],
    );

    const resetAccessibilityState = useMemo(
        () => ({ disabled: isResetDisabled }),
        [isResetDisabled],
    );

    const soundIconColor = soundEnabled
        ? palette.primary
        : palette.charcoalDark;
    const vibrationIconColor = vibrationEnabled
        ? palette.primary
        : palette.charcoalDark;

    return (
        <View style={styles.togglesRow} accessibilityLanguage={resolvedLang}>
            <TouchableOpacity
                activeOpacity={ACTIVE_OPACITY}
                accessibilityRole="button"
                accessibilityLabel={soundLabel}
                accessibilityState={soundAccessibilityState}
                onPress={onToggleSound}
                style={soundCardStyle}
            >
                <View style={soundBadgeStyle}>
                    <MalaActionIcon
                        name={soundEnabled ? 'volume' : 'volumeX'}
                        color={soundIconColor}
                        size={SOUND_ICON_SIZE}
                    />
                </View>
                <Text
                    style={styles.toggleText}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {soundLabel}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={ACTIVE_OPACITY}
                accessibilityRole="button"
                accessibilityLabel={vibrationLabel}
                accessibilityState={vibrationAccessibilityState}
                onPress={onToggleVibration}
                style={vibrationCardStyle}
            >
                <View style={vibrationBadgeStyle}>
                    <MalaActionIcon
                        name={vibrationEnabled ? 'vibrateOn' : 'vibrateOff'}
                        color={vibrationIconColor}
                        size={VIBRATION_ICON_SIZE}
                    />
                </View>
                <Text
                    style={styles.toggleText}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {vibrationLabel}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={ACTIVE_OPACITY}
                accessibilityRole="button"
                accessibilityLabel={resetLabel}
                accessibilityState={resetAccessibilityState}
                onPress={onReset}
                disabled={isResetDisabled}
                style={styles.toggleCard}
            >
                <View style={styles.toggleIconBadge}>
                    <MalaActionIcon
                        name="reset"
                        color={palette.charcoalDark}
                        size={RESET_ICON_SIZE}
                    />
                </View>
                <Text
                    style={styles.toggleText}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {resetLabel}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

MalaControlsRow.displayName = 'MalaControlsRow';

export default memo(MalaControlsRow);