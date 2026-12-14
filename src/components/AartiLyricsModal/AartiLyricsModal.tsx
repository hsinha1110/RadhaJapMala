
import React, { memo, useCallback, useEffect, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';

import { ThemeType } from '@/styles/colors';
import useAartisStyles from '@/components/AartiLyricsModal/styles';

export type AartiLangCode = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

export type LocalizedAartiText = Record<AartiLangCode, string>;

export interface AartiDataItem {
    id: string;
    title: LocalizedAartiText;
    subtitle: LocalizedAartiText;
    summary: LocalizedAartiText;
    lyrics: LocalizedAartiText;
}

interface AartiLyricsModalProps {
    visible: boolean;
    aarti: AartiDataItem | null;
    language: AartiLangCode;
    theme: ThemeType;
    closeLabel: string;
    onClose: () => void;
}

const pickText = (
    content: Partial<LocalizedAartiText> | undefined,
    lang: AartiLangCode,
): string => {
    if (!content) return '';

    return (
        content[lang]?.trim() ||
        content.hi?.trim() ||
        content.en?.trim() ||
        ''
    );
};

const AartiLyricsModal: React.FC<AartiLyricsModalProps> = ({
    visible,
    aarti,
    language,
    theme,
    closeLabel,
    onClose,
}) => {
    const styles = useAartisStyles(language, theme);

    const [fontScale, setFontScale] = useState(1);

    useEffect(() => {
        if (visible && aarti) {
            setFontScale(1);
        }
    }, [visible, aarti]);

    const handleDecreaseFont = useCallback(() => {
        setFontScale(prev =>
            Math.max(0.85, Number((prev - 0.1).toFixed(2))),
        );
    }, []);

    const handleIncreaseFont = useCallback(() => {
        setFontScale(prev =>
            Math.min(1.4, Number((prev + 0.1).toFixed(2))),
        );
    }, []);

    const handleRequestClose = useCallback(() => {
        setFontScale(1);
        onClose();
    }, [onClose]);

    const baseFontSize = styles.lyricsText.fontSize ?? 16;
    const baseLineHeight = styles.lyricsText.lineHeight ?? 26;

    const titleText = aarti ? pickText(aarti.title, language) : '';
    const summaryText = aarti ? pickText(aarti.summary, language) : '';
    const lyricsText = aarti ? pickText(aarti.lyrics, language) : '';

    return (
        <Modal
            visible={visible && Boolean(aarti)}
            animationType="slide"
            presentationStyle="fullScreen"
            transparent={false}
            statusBarTranslucent
            onRequestClose={handleRequestClose}
        >
            <View style={styles.modalBackdrop}>
                <View style={styles.modalSheet}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle} numberOfLines={2}>
                            {titleText}
                        </Text>

                        <View style={styles.controlsRow}>
                            <Pressable
                                onPress={handleDecreaseFont}
                                style={styles.closeBtn}
                                accessibilityRole="button"
                                accessibilityLabel="Decrease text size"
                            >
                                <Text style={styles.closeBtnText}>A-</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleIncreaseFont}
                                style={styles.closeBtn}
                                accessibilityRole="button"
                                accessibilityLabel="Increase text size"
                            >
                                <Text style={styles.closeBtnText}>A+</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleRequestClose}
                                style={styles.closeBtn}
                                accessibilityRole="button"
                                accessibilityLabel={closeLabel}
                            >
                                <Text style={styles.closeBtnText}>
                                    {closeLabel}
                                </Text>
                            </Pressable>
                        </View>
                    </View>

                    <ScrollView
                        style={styles.modalScroll}
                        contentContainerStyle={styles.modalScrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {summaryText ? (
                            <Text style={styles.cardSubtitle}>
                                {summaryText}
                            </Text>
                        ) : null}

                        <Text
                            style={[
                                styles.lyricsText,
                                styles.lyricsSpacing,
                                {
                                    fontSize: Math.round(
                                        baseFontSize * fontScale,
                                    ),
                                    lineHeight: Math.round(
                                        baseLineHeight * fontScale,
                                    ),
                                },
                            ]}
                        >
                            {lyricsText}
                        </Text>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

export default memo(AartiLyricsModal);
