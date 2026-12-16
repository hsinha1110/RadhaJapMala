import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';
import {
    Cog6ToothIcon,
    DevicePhoneMobileIcon,
    SpeakerWaveIcon,
    SpeakerXMarkIcon,
} from 'react-native-heroicons/solid';
import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import MalaRing from '@/components/MalaRing/MalaRing';
import { MalaModeSectionProps } from '@/navigation/types';

interface VibrationIconProps {
    size: number;
    color: string;
    vibrating: boolean;
}

const iconStyles = StyleSheet.create({
    waveRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 1,
    },
});

const VibrationMobileIcon: React.FC<VibrationIconProps> = ({
    size,
    color,
    vibrating,
}) => {
    if (!vibrating) {
        return <DevicePhoneMobileIcon size={size} color={color} />;
    }

    const waveWidth = Math.max(5, Math.round(size * 0.28));

    return (
        <View style={iconStyles.waveRow}>
            <Svg width={waveWidth} height={size} viewBox="0 0 8 24" fill="none">
                <Path
                    d="M6 5C2.5 8.5 2.5 15.5 6 19"
                    stroke={color}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                />
            </Svg>
            <DevicePhoneMobileIcon size={size} color={color} />
            <Svg width={waveWidth} height={size} viewBox="0 0 8 24" fill="none">
                <Path
                    d="M2 5C5.5 8.5 5.5 15.5 2 19"
                    stroke={color}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                />
            </Svg>
        </View>
    );
};

const MalaModeSection: React.FC<MalaModeSectionProps> = ({
    palette,
    language,
    mantraLabel,
    soundEnabled,
    vibrationEnabled,
    ringProps,
    onOpenSettings,
    onToggleSound,
    onToggleVibration,
}) => {
    const { t } = useTranslation();
    const styles = useJapCounterStyles(palette, language);

    const actions = useMemo(
        () => [
            {
                key: 'settings',
                label: t('japCounter.settings', {
                    lng: language,
                    defaultValue: 'सेटिंग्स',
                }),
                active: false,
                onPress: onOpenSettings,
                renderIcon: (color: string) => (
                    <Cog6ToothIcon size={18} color={color} />
                ),
            },
            {
                key: 'sound',
                label: t('japCounter.sound', {
                    lng: language,
                    defaultValue: 'ध्वनि',
                }),
                active: soundEnabled,
                onPress: onToggleSound,
                renderIcon: (color: string) => {
                    const SoundIcon = soundEnabled
                        ? SpeakerWaveIcon
                        : SpeakerXMarkIcon;
                    return <SoundIcon size={18} color={color} />;
                },
            },
            {
                key: 'vibration',
                label: t('japCounter.vibration', {
                    lng: language,
                    defaultValue: 'वाइब्रेशन',
                }),
                active: vibrationEnabled,
                onPress: onToggleVibration,
                renderIcon: (color: string) => (
                    <VibrationMobileIcon
                        size={18}
                        color={color}
                        vibrating={vibrationEnabled}
                    />
                ),
            },
        ],
        [
            t,
            language,
            soundEnabled,
            vibrationEnabled,
            onOpenSettings,
            onToggleSound,
            onToggleVibration,
        ],
    );

    return (
        <View style={styles.modeSection}>
            <View style={styles.malaCenter}>
                <MalaRing {...ringProps} />
            </View>

            <Text
                style={styles.mantraTitle}
                numberOfLines={2}
                allowFontScaling={false}
            >
                {mantraLabel}
            </Text>

            <View style={styles.actionsRow}>
                {actions.map(({ key, label, active, onPress, renderIcon }) => {
                    const iconColor = active ? palette.buttonPrimary : palette.text;

                    return (
                        <TouchableOpacity
                            key={key}
                            accessibilityRole="button"
                            accessibilityState={
                                key === 'settings' ? undefined : { selected: active }
                            }
                            style={[styles.actionCard, active && styles.actionCardActive]}
                            activeOpacity={0.85}
                            onPress={onPress}
                        >
                            <View
                                style={[
                                    styles.actionBadge,
                                    active && styles.actionBadgeActive,
                                ]}
                            >
                                {renderIcon(iconColor)}
                            </View>
                            <Text
                                style={styles.actionTitle}
                                numberOfLines={1}
                                allowFontScaling={false}
                            >
                                {label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

export default memo(MalaModeSection);