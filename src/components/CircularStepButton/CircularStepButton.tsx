import React, { memo, useMemo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import { CircularStepButtonProps } from '@/navigation/types';

const ACTIVE_OPACITY = 0.8;
const DISABLED_STYLE = { opacity: 0.45 } as const;

const CircularStepButton: React.FC<CircularStepButtonProps> = ({
    palette,
    language,
    symbol,
    onPress,
    disabled = false,
}) => {
    const styles = useJapCounterStyles(palette, language);

    const buttonStyle = useMemo(
        () =>
            disabled
                ? [styles.stepButton, DISABLED_STYLE]
                : styles.stepButton,
        [styles.stepButton, disabled],
    );

    const accessibilityState = useMemo(
        () => ({ disabled }),
        [disabled],
    );

    return (
        <TouchableOpacity
            style={buttonStyle}
            activeOpacity={ACTIVE_OPACITY}
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={accessibilityState}
        >
            <Text style={styles.stepButtonText} numberOfLines={1}>
                {symbol}
            </Text>
        </TouchableOpacity>
    );
};

CircularStepButton.displayName = 'CircularStepButton';

export default memo(CircularStepButton);