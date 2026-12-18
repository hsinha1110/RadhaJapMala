import React, { memo, useEffect, useMemo, useState } from 'react';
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
import { VibrationIconProps } from '@/components/MalaModeSection/MalaModeSectionProps';

const ACTION_ICON_SIZE = 18;
const ACTION_ACTIVE_OPACITY = 0.85;
const WAVE_VIEW_BOX = '0 0 8 24';
const LEFT_WAVE_PATH = 'M6 5C2.5 8.5 2.5 15.5 6 19';
const RIGHT_WAVE_PATH = 'M2 5C5.5 8.5 5.5 15.5 2 19';

const iconStyles = StyleSheet.create({
    waveRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 1,
    },
});

const VibrationMobileIcon: React.FC<VibrationIconProps> = memo(
    ({ size, color, vibrating }) => {
        const waveWidth = useMemo(
            () => Math.max(5, Math.round(size * 0.28)),
            [size],
        );

        if (!vibrating) {
            return <DevicePhoneMobileIcon size={size} color={color} />;
        }

        return (
            <View style={iconStyles.waveRow} accessible={false}>
                <Svg
                    width={waveWidth}
                    height={size}
                    viewBox={WAVE_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <Path
                        d={LEFT_WAVE_PATH}
                        stroke={color}
                        strokeWidth={2.2}
                        strokeLinecap="round"
                    />
                </Svg>
                <DevicePhoneMobileIcon size={size} color={color} />
                <Svg
                    width={waveWidth}
                    height={size}
                    viewBox={WAVE_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <Path
                        d={RIGHT_WAVE_PATH}
                        stroke={color}
                        strokeWidth={2.2}
                        strokeLinecap="round"
                    />
                </Svg>
            </View>
        );
    },
);

VibrationMobileIcon.displayName = 'VibrationMobileIcon';

const MalaModeSection: React.FC<MalaModeSectionProps> = ({
    palette,
    language: controlledLanguage,
    mantraLabel,
    soundEnabled,
    vibrationEnabled,
    ringProps,
    onOpenSettings,
    onToggleSound,
    onToggleVibration,
}) => {
    const { t, i18n } = useTranslation();

    const [activeLang, setActiveLang] = useState<string>(
        () =>
            controlledLanguage ||
            i18n.resolvedLanguage ||
            i18n.language ||
            'hi',
    );

    useEffect(() => {
        if (controlledLanguage) {
            setActiveLang(prev =>
                prev === controlledLanguage ? prev : controlledLanguage,
            );
            return;
        }

        const handleLanguageChanged = (lng?: string) => {
            const next =
                lng || i18n.resolvedLanguage || i18n.language || 'hi';
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLanguageChanged);
        return () => {
            i18n.off('languageChanged', handleLanguageChanged);
        };
    }, [controlledLanguage, i18n]);

    const styles = useJapCounterStyles(palette, activeLang);

    const actions = useMemo(() => {
        const SoundIcon = soundEnabled ? SpeakerWaveIcon : SpeakerXMarkIcon;

        return [
            {
                key: 'settings',
                label: String(
                    t('japCounter.settings', {
                        lng: activeLang,
                        defaultValue: 'सेटिंग्स',
                    }),
                ),
                active: false,
                selectable: false,
                onPress: onOpenSettings,
                cardStyle: styles.actionCard,
                badgeStyle: styles.actionBadge,
                iconColor: palette.text,
                renderIcon: (color: string) => (
                    <Cog6ToothIcon size={ACTION_ICON_SIZE} color={color} />
                ),
            },
            {
                key: 'sound',
                label: String(
                    t('japCounter.sound', {
                        lng: activeLang,
                        defaultValue: 'ध्वनि',
                    }),
                ),
                active: soundEnabled,
                selectable: true,
                onPress: onToggleSound,
                cardStyle: soundEnabled
                    ? [styles.actionCard, styles.actionCardActive]
                    : styles.actionCard,
                badgeStyle: soundEnabled
                    ? [styles.actionBadge, styles.actionBadgeActive]
                    : styles.actionBadge,
                iconColor: soundEnabled ? palette.buttonPrimary : palette.text,
                renderIcon: (color: string) => (
                    <SoundIcon size={ACTION_ICON_SIZE} color={color} />
                ),
            },
            {
                key: 'vibration',
                label: String(
                    t('japCounter.vibration', {
                        lng: activeLang,
                        defaultValue: 'वाइब्रेशन',
                    }),
                ),
                active: vibrationEnabled,
                selectable: true,
                onPress: onToggleVibration,
                cardStyle: vibrationEnabled
                    ? [styles.actionCard, styles.actionCardActive]
                    : styles.actionCard,
                badgeStyle: vibrationEnabled
                    ? [styles.actionBadge, styles.actionBadgeActive]
                    : styles.actionBadge,
                iconColor: vibrationEnabled ? palette.buttonPrimary : palette.text,
                renderIcon: (color: string) => (
                    <VibrationMobileIcon
                        size={ACTION_ICON_SIZE}
                        color={color}
                        vibrating={vibrationEnabled}
                    />
                ),
            },
        ];
    }, [
        t,
        activeLang,
        soundEnabled,
        vibrationEnabled,
        onOpenSettings,
        onToggleSound,
        onToggleVibration,
        styles.actionCard,
        styles.actionCardActive,
        styles.actionBadge,
        styles.actionBadgeActive,
        palette.buttonPrimary,
        palette.text,
    ]);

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
                {actions.map(
                    ({
                        key,
                        label,
                        active,
                        selectable,
                        onPress,
                        cardStyle,
                        badgeStyle,
                        iconColor,
                        renderIcon,
                    }) => (
                        <TouchableOpacity
                            key={key}
                            accessibilityRole="button"
                            accessibilityState={
                                selectable ? { selected: active } : undefined
                            }
                            style={cardStyle}
                            activeOpacity={ACTION_ACTIVE_OPACITY}
                            onPress={onPress}
                        >
                            <View style={badgeStyle}>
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
                    ),
                )}
            </View>
        </View>
    );
};

MalaModeSection.displayName = 'MalaModeSection';

export default memo(MalaModeSection);