
import { memo } from 'react';
import {
    Text,
    TouchableOpacity,
} from 'react-native';

import { PlusCircleIcon } from 'react-native-heroicons/outline';

import type { StreakActionButtonProps } from '@/components/StreakActionButton/StreakActionButtonProps';

const StreakActionButton = ({
    label,
    onPress,
    disabled = false,
    iconColor,
    iconSize = 16,
    buttonStyle,
    disabledStyle,
    textStyle,
    testID,
}: StreakActionButtonProps) => {
    return (
        <TouchableOpacity
            testID={testID}
            style={[
                buttonStyle,
                disabled && disabledStyle,
            ]}
            onPress={onPress}
            activeOpacity={0.82}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{
                disabled,
            }}
        >
            <PlusCircleIcon
                size={iconSize}
                color={iconColor}
            />

            <Text
                style={textStyle}
                numberOfLines={1}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
};

StreakActionButton.displayName = 'StreakActionButton';

export default memo(StreakActionButton);
