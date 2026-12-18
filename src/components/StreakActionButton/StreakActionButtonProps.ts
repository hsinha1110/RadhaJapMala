
import type {
    StyleProp,
    TextStyle,
    ViewStyle,
} from 'react-native';

export interface StreakActionButtonProps {
    readonly label: string;
    readonly onPress: () => void;
    readonly disabled?: boolean;
    readonly iconColor: string;
    readonly iconSize?: number;
    readonly buttonStyle?: StyleProp<ViewStyle>;
    readonly disabledStyle?: StyleProp<ViewStyle>;
    readonly textStyle?: StyleProp<TextStyle>;
    readonly testID?: string;
}
