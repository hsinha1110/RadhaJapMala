import { AppColors } from '@/styles/colors';
import { StyleProp, TextStyle, ViewStyle } from 'react-native';

export type MalaControlStyleMap = {
    togglesRow?: StyleProp<ViewStyle>;
    toggleCard?: StyleProp<ViewStyle>;
    toggleCardActive?: StyleProp<ViewStyle>;
    toggleIconBadge?: StyleProp<ViewStyle>;
    toggleIconBadgeActive?: StyleProp<ViewStyle>;
    toggleText?: StyleProp<TextStyle>;
};

export interface MalaControlsRowProps {
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    isResetDisabled: boolean;
    soundLabel: string;
    vibrationLabel: string;
    resetLabel: string;
    palette: AppColors;
    styles: MalaControlStyleMap;
    lang?: string;
    onToggleSound: () => void;
    onToggleVibration: () => void;
    onReset: () => void;
}