import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MalaActionIcon from '@/components/MalaActionIcon/MalaActionIcon';
import { AppColors } from '@/styles/colors';

interface MalaControlsRowProps {
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    isResetDisabled: boolean;
    soundLabel: string;
    vibrationLabel: string;
    resetLabel: string;
    palette: AppColors;
    styles: Record<string, any>;
    onToggleSound: () => void;
    onToggleVibration: () => void;
    onReset: () => void;
}

const MalaControlsRow: React.FC<MalaControlsRowProps> = ({
    soundEnabled,
    vibrationEnabled,
    isResetDisabled,
    soundLabel,
    vibrationLabel,
    resetLabel,
    palette,
    styles,
    onToggleSound,
    onToggleVibration,
    onReset,
}) => {
    return (
        <View style={styles.togglesRow}>
            <TouchableOpacity
                activeOpacity={0.82}
                onPress={onToggleSound}
                style={[styles.toggleCard, soundEnabled && styles.toggleCardActive]}
            >
                <View
                    style={[
                        styles.toggleIconBadge,
                        soundEnabled && styles.toggleIconBadgeActive,
                    ]}
                >
                    <MalaActionIcon
                        name={soundEnabled ? 'volume' : 'volumeX'}
                        color={soundEnabled ? palette.primary : palette.charcoalDark}
                        size={20}
                    />
                </View>
                <Text style={styles.toggleText} numberOfLines={1}>
                    {soundLabel}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.82}
                onPress={onToggleVibration}
                style={[
                    styles.toggleCard,
                    vibrationEnabled && styles.toggleCardActive,
                ]}
            >
                <View
                    style={[
                        styles.toggleIconBadge,
                        vibrationEnabled && styles.toggleIconBadgeActive,
                    ]}
                >
                    <MalaActionIcon
                        name={vibrationEnabled ? 'vibrateOn' : 'vibrateOff'}
                        color={vibrationEnabled ? palette.primary : palette.charcoalDark}
                        size={20}
                    />
                </View>
                <Text style={styles.toggleText} numberOfLines={1}>
                    {vibrationLabel}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.82}
                onPress={onReset}
                disabled={isResetDisabled}
                style={styles.toggleCard}
            >
                <View style={styles.toggleIconBadge}>
                    <MalaActionIcon
                        name="reset"
                        color={palette.charcoalDark}
                        size={19}
                    />
                </View>
                <Text style={styles.toggleText} numberOfLines={1}>
                    {resetLabel}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default memo(MalaControlsRow);