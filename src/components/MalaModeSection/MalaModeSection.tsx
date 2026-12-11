import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import MalaRing from '@/components/MalaRing/MalaRing';
import { MalaModeSectionProps } from '@/navigation/types';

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

    const actions = [
        {
            key: 'settings',
            icon: '⚙',
            label: t('japCounter.settings', { defaultValue: 'सेटिंग्स' }),
            active: false,
            onPress: onOpenSettings,
        },
        {
            key: 'sound',
            icon: '♪',
            label: t('japCounter.sound', { defaultValue: 'ध्वनि' }),
            active: soundEnabled,
            onPress: onToggleSound,
        },
        {
            key: 'vibration',
            icon: '✦',
            label: t('japCounter.vibration', { defaultValue: 'वाइब्रेशन' }),
            active: vibrationEnabled,
            onPress: onToggleVibration,
        },
    ];

    return (
        <View style={styles.modeSection}>
            <View style={styles.malaCenter}>
                <MalaRing {...ringProps} />
            </View>

            <Text style={styles.mantraTitle} numberOfLines={2}>
                {mantraLabel}
            </Text>

            <View style={styles.actionsRow}>
                {actions.map(item => (
                    <TouchableOpacity
                        key={item.key}
                        style={[styles.actionCard, item.active && styles.actionCardActive]}
                        activeOpacity={0.85}
                        onPress={item.onPress}
                    >
                        <View style={[styles.actionBadge, item.active && styles.actionBadgeActive]}>
                            <Text style={styles.actionIcon}>{item.icon}</Text>
                        </View>
                        <Text style={styles.actionTitle} numberOfLines={1}>
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

export default memo(MalaModeSection);