import { StyleProp, TextStyle, ViewStyle } from "react-native";

export interface StreakActionButtonProps {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    iconColor: string;
    iconSize?: number;
    buttonStyle?: StyleProp<ViewStyle>;
    disabledStyle?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    testID?: string;
}
