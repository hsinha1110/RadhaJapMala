import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    I18nManager,
    Modal,
    Pressable,
    Text,
    useColorScheme,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';

import { Colors, ThemeType } from '@/styles/colors';
import useExitDialogStyles, { normalizeLanguage } from './styles';

export interface ExitDialogProps {
    visible: boolean;
    onCancel: () => void;
    onConfirmExit: () => void;
    title?: string;
    message?: string;
    cancelLabel?: string;
    confirmLabel?: string;
    language?: string;
}

const ExitDialog: React.FC<ExitDialogProps> = ({
    visible,
    onCancel,
    onConfirmExit,
    title,
    message,
    cancelLabel,
    confirmLabel,
    language,
}) => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;
    const isRTL = I18nManager.isRTL;

    const [activeLng, setActiveLng] = useState<string>(
        language || i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        if (language) {
            setActiveLng(language);
            return;
        }

        const handleLanguageChanged = (lng?: string) => {
            setActiveLng(lng || i18n.resolvedLanguage || i18n.language || 'hi');
        };

        handleLanguageChanged();
        i18n.on('languageChanged', handleLanguageChanged);

        return () => {
            i18n.off('languageChanged', handleLanguageChanged);
        };
    }, [language, i18n]);

    const currentLang = useMemo(
        () => normalizeLanguage(activeLng),
        [activeLng],
    );
    const styles = useExitDialogStyles(currentLang, palette, isRTL);

    const resolvedTitle = useMemo(
        () => title ?? String(t('exitDialog.title', { lng: currentLang })),
        [currentLang, t, title],
    );

    const resolvedMessage = useMemo(
        () => message ?? String(t('exitDialog.message', { lng: currentLang })),
        [currentLang, message, t],
    );

    const resolvedCancel = useMemo(
        () => cancelLabel ?? String(t('exitDialog.cancel', { lng: currentLang })),
        [cancelLabel, currentLang, t],
    );

    const resolvedConfirm = useMemo(
        () =>
            confirmLabel ?? String(t('exitDialog.confirm', { lng: currentLang })),
        [confirmLabel, currentLang, t],
    );

    const handleBackdropPress = useCallback(() => {
        onCancel();
    }, [onCancel]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onCancel}
        >
            <Pressable style={styles.backdrop} onPress={handleBackdropPress}>
                <Pressable style={styles.card} onPress={() => undefined}>
                    <Text style={styles.title}>{resolvedTitle}</Text>
                    <Text style={styles.message}>{resolvedMessage}</Text>

                    <View style={styles.actionsRow}>
                        <Pressable
                            onPress={onCancel}
                            accessibilityRole="button"
                            style={({ pressed }) => [
                                styles.secondaryBtnWrap,
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text numberOfLines={1} style={styles.secondaryBtnText}>
                                {resolvedCancel}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={onConfirmExit}
                            accessibilityRole="button"
                            style={({ pressed }) => [
                                styles.primaryBtnWrap,
                                pressed && styles.pressed,
                            ]}
                        >
                            <LinearGradient
                                colors={['#4B006E', '#850078', '#B51270']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradientBtn}
                            >
                                <Text numberOfLines={1} style={styles.primaryBtnText}>
                                    {resolvedConfirm}
                                </Text>
                            </LinearGradient>
                        </Pressable>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default memo(ExitDialog);