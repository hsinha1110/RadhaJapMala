import React, { memo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import { CircularStepButtonProps } from '@/navigation/types';

const CircularStepButton: React.FC<CircularStepButtonProps> = ({
    palette,
    language,
    symbol,
    onPress,
    disabled = false,
}) => {
    const styles = useJapCounterStyles(palette, language);

    return (
        <TouchableOpacity
            style={[styles.stepButton, disabled && { opacity: 0.45 }]}
            activeOpacity={0.8}
            onPress={onPress}
            disabled={disabled}
        >
            <Text style={styles.stepButtonText}>{symbol}</Text>
        </TouchableOpacity>
    );
};

export default memo(CircularStepButton);