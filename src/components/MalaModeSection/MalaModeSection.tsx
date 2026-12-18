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
import { MalaModeSectionProps, normalizeLang } from '@/navigation/types';
import { VibrationIconProps } from '@/components/MalaModeSection/MalaModeSectionProps';

type MalaModeSectionExtendedProps = MalaModeSectionProps & {
    lang?: string;
};

const ACTION_ICON_SIZE = 18;
const ACTION_ACTIVE_OPACITY = 0.85;
const WAVE_VIEW_BOX = '0 0 8 24';
const LEFT_WAVE_PATH = 'M6 5C2.5 8.5 2.5 15.5 6 19';
const RIGHT_WAVE_PATH = 'M2 5C5.5 8.5 5.5 15.5 2 19';
const MAX_WAVE_CACHE_ENTRIES = 16;

const DEFAULT_SETTINGS_LABEL = 'सेटिंग्स';
const DEFAULT_SOUND_LABEL = 'ध्वनि';
const DEFAULT_VIBRATION_LABEL = 'वाइब्रेशन';

const iconStyles = StyleSheet.create({
    waveRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 1,
    },
});

const WAVE_CACHE = new Map<string, React.ReactElement>();

const getCachedWaveSvg = (
    side: 'left' | 'right',
    waveWidth: number,
    size: number,
    color: string,
): React.ReactElement => {
    const key = `${side}:${waveWidth}:${size}:${color}`;
    const cached = WAVE_CACHE.get(key);
    if (cached) {
        WAVE_CACHE.delete(key);
        WAVE_CACHE.set(key, cached);
        return cached;
    }

    const pathData = side === 'left' ? LEFT_WAVE_PATH : RIGHT_WAVE_PATH;
    const element = (
        <Svg
            width={waveWidth}
            height={size}
            viewBox={WAVE_VIEW_BOX}
            fill="none"
            accessible={false}
        >
            <Path
                d={pathData}
                stroke={color}
                strokeWidth={2.2}
                strokeLinecap="round"
            />
        </Svg>
    );

    if (WAVE_CACHE.size >= MAX_WAVE_CACHE_ENTRIES) {
        const oldestKey = WAVE_CACHE.keys().next().value;
        if (oldestKey !== undefined) {
            WAVE_CACHE.delete(oldestKey);
        }
    }
    WAVE_CACHE.set(key, element);
    return element;
};

const areVibrationIconPropsEqual = (
    prev: VibrationIconProps,
    next: VibrationIconProps,
): boolean =>
    prev.size === next.size &&
    prev.color === next.color &&
    prev.vibrating === next.vibrating;

const VibrationMobileIcon: React.FC<VibrationIconProps> = memo(
    ({ size, color, vibrating }) => {
        const waveWidth = useMemo(
            () => Math.max(5, Math.round(size * 0.28)),
            [size],
        );

        if (!vibrating) {
            return <DevicePhoneMobileIcon size={size} color={color} />;
        }

        const leftWave = useMemo(
            () => getCachedWaveSvg('left', waveWidth, size, color),
            [waveWidth, size, color],
        );
        const rightWave = useMemo(
            () => getCachedWaveSvg('right', waveWidth, size, color),
            [waveWidth, size, color],
        );

        return (
            <View style={iconStyles.waveRow} accessible={false}>
                {leftWave}
                <DevicePhoneMobileIcon size={size} color={color} />
                {rightWave}
            </View>
        );
    },
    areVibrationIconPropsEqual,
);

VibrationMobileIcon.displayName = 'VibrationMobileIcon';

const MalaModeSection: React.FC<MalaModeSectionExtendedProps> = ({
    palette,
    language: controlledLanguage,
    lang,
    mantraLabel,
    soundEnabled,
    vibrationEnabled,
    ringProps,
    onOpenSettings,
    onToggleSound,
    onToggleVibration,
}) => {
    const { t, i18n } = useTranslation();

    const explicitLang = lang ?? controlledLanguage;

    const fallbackLang = useMemo(
        () =>
            normalizeLang(
                i18n.resolvedLanguage || i18n.language || 'hi',
            ),
        [i18n.resolvedLanguage, i18n.language],
    );

    const [activeLang, setActiveLang] = useState<string>(() =>
        normalizeLang(explicitLang || fallbackLang),
    );

    useEffect(() => {
        const nextLang = normalizeLang(explicitLang || fallbackLang);
        setActiveLang(prev => (prev === nextLang ? prev : nextLang));
    }, [explicitLang, fallbackLang]);

    useEffect(() => {
        if (explicitLang) return;

        const handleLanguageChanged = (lng?: string) => {
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language || 'hi',
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLanguageChanged);
        return () => {
            i18n.off('languageChanged', handleLanguageChanged);
        };
    }, [explicitLang, i18n]);

    const styles = useJapCounterStyles(palette, activeLang);

    const actions = useMemo(() => {
        const SoundIcon = soundEnabled ? SpeakerWaveIcon : SpeakerXMarkIcon;

        return [
            {
                key: 'settings',
                label: String(
                    t('japCounter.settings', {
                        lng: activeLang,
                        defaultValue: DEFAULT_SETTINGS_LABEL,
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
                        defaultValue: DEFAULT_SOUND_LABEL,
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
                        defaultValue: DEFAULT_VIBRATION_LABEL,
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
                            accessibilityLabel={label}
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