import React, { memo, useMemo } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';

import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import { CircularStepButtonProps, normalizeLang } from '@/navigation/types';

type CircularStepButtonExtendedProps = CircularStepButtonProps & {
    lang?: string;
};

const ACTIVE_OPACITY = 0.8;
const DISABLED_STYLE = { opacity: 0.45 } as const;

const CircularStepButton: React.FC<CircularStepButtonExtendedProps> = ({
    palette,
    language,
    lang,
    symbol,
    onPress,
    disabled = false,
}) => {
    const { i18n } = useTranslation();

    const resolvedLang = useMemo(
        () =>
            normalizeLang(
                lang ||
                language ||
                i18n.resolvedLanguage ||
                i18n.language ||
                'hi',
            ),
        [lang, language, i18n.resolvedLanguage, i18n.language],
    );

    const styles = useJapCounterStyles(palette, resolvedLang);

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
            accessibilityLabel={symbol}
            accessibilityState={accessibilityState}
        >
            <Text
                style={styles.stepButtonText}
                numberOfLines={1}
                allowFontScaling={false}
            >
                {symbol}
            </Text>
        </TouchableOpacity>
    );
};

CircularStepButton.displayName = 'CircularStepButton';

export default memo(CircularStepButton);