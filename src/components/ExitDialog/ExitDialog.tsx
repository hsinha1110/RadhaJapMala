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
import { Colors, ThemeType, commonColors } from '@/styles/colors';
import useExitDialogStyles, { normalizeLanguage } from './styles';
import { ExitDialogProps } from '@/components/ExitDialog/ExitDialogProps';

const GRADIENT_START = { x: 0, y: 0 } as const;
const GRADIENT_END = { x: 1, y: 0 } as const;
const CARD_STOP_PROPAGATION = () => undefined;

const ExitDialog: React.FC<ExitDialogProps> = ({
    visible,
    onCancel,
    onConfirmExit,
    title,
    message,
    cancelLabel,
    confirmLabel,
    lang,
    language,
}) => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const isRTL = I18nManager.isRTL;

    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const explicitLng = lang ?? language;

    const [activeLng, setActiveLng] = useState<string>(
        () => explicitLng || i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        if (explicitLng) {
            setActiveLng(prev => (prev === explicitLng ? prev : explicitLng));
            return;
        }

        const handleLanguageChanged = (lng?: string) => {
            const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
            setActiveLng(prev => (prev === next ? prev : next));
        };

        handleLanguageChanged();
        i18n.on('languageChanged', handleLanguageChanged);

        return () => {
            i18n.off('languageChanged', handleLanguageChanged);
        };
    }, [explicitLng, i18n]);

    const currentLang = useMemo(
        () => normalizeLanguage(activeLng),
        [activeLng],
    );
    const styles = useExitDialogStyles(currentLang, palette, isRTL);

    const gradientColors = useMemo(
        () => [
            palette.primary ?? commonColors.headerGradStart,
            palette.headerGradMid ?? palette.secondary ?? commonColors.headerGradMid,
            palette.headerGradEnd ?? palette.accent ?? commonColors.headerGradEnd,
        ],
        [palette],
    );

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

    const secondaryBtnStyle = useCallback(
        ({ pressed }: { pressed: boolean }) => [
            styles.secondaryBtnWrap,
            pressed && styles.pressed,
        ],
        [styles.secondaryBtnWrap, styles.pressed],
    );

    const primaryBtnStyle = useCallback(
        ({ pressed }: { pressed: boolean }) => [
            styles.primaryBtnWrap,
            pressed && styles.pressed,
        ],
        [styles.primaryBtnWrap, styles.pressed],
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onCancel}
        >
            <Pressable style={styles.backdrop} onPress={handleBackdropPress}>
                <Pressable style={styles.card} onPress={CARD_STOP_PROPAGATION}>
                    <Text style={styles.title} allowFontScaling={false}>
                        {resolvedTitle}
                    </Text>
                    <Text style={styles.message} allowFontScaling={false}>
                        {resolvedMessage}
                    </Text>

                    <View style={styles.actionsRow}>
                        <Pressable
                            onPress={onCancel}
                            accessibilityRole="button"
                            accessibilityLabel={resolvedCancel}
                            style={secondaryBtnStyle}
                        >
                            <Text
                                numberOfLines={1}
                                allowFontScaling={false}
                                style={styles.secondaryBtnText}
                            >
                                {resolvedCancel}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={onConfirmExit}
                            accessibilityRole="button"
                            accessibilityLabel={resolvedConfirm}
                            style={primaryBtnStyle}
                        >
                            <LinearGradient
                                colors={gradientColors}
                                start={GRADIENT_START}
                                end={GRADIENT_END}
                                style={styles.gradientBtn}
                            >
                                <Text
                                    numberOfLines={1}
                                    allowFontScaling={false}
                                    style={styles.primaryBtnText}
                                >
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

ExitDialog.displayName = 'ExitDialog';

export default memo(ExitDialog);