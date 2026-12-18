import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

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
    language?: AartiLangCode;
    theme: ThemeType;
    closeLabel: string;
    onClose: () => void;
}

const SUPPORTED_LANGS = new Set<AartiLangCode>(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

const normalizeLang = (lng?: string): AartiLangCode => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase() as AartiLangCode;
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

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

const FONT_SCALE_MIN = 0.85;
const FONT_SCALE_MAX = 1.4;
const FONT_SCALE_STEP = 0.1;

const AartiLyricsModal: React.FC<AartiLyricsModalProps> = ({
    visible,
    aarti,
    language: propLanguage,
    theme,
    closeLabel,
    onClose,
}) => {
    const { i18n } = useTranslation();

    const [activeLang, setActiveLang] = useState<AartiLangCode>(() =>
        normalizeLang(propLanguage || i18n.resolvedLanguage || i18n.language),
    );

    useEffect(() => {
        const nextProp = propLanguage ? normalizeLang(propLanguage) : null;
        if (nextProp) {
            setActiveLang(prev => (prev === nextProp ? prev : nextProp));
        }
    }, [propLanguage]);

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            if (propLanguage) return;
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n, propLanguage]);

    const styles = useAartisStyles(activeLang, theme);

    const [fontScale, setFontScale] = useState(1);

    useEffect(() => {
        if (visible && aarti) {
            setFontScale(1);
        }
    }, [visible, aarti]);

    const handleDecreaseFont = useCallback(() => {
        setFontScale(prev =>
            Math.max(FONT_SCALE_MIN, Number((prev - FONT_SCALE_STEP).toFixed(2))),
        );
    }, []);

    const handleIncreaseFont = useCallback(() => {
        setFontScale(prev =>
            Math.min(FONT_SCALE_MAX, Number((prev + FONT_SCALE_STEP).toFixed(2))),
        );
    }, []);

    const handleRequestClose = useCallback(() => {
        setFontScale(1);
        onClose();
    }, [onClose]);

    const { titleText, summaryText, lyricsText } = useMemo(() => {
        if (!aarti) {
            return { titleText: '', summaryText: '', lyricsText: '' };
        }
        return {
            titleText: pickText(aarti.title, activeLang),
            summaryText: pickText(aarti.summary, activeLang),
            lyricsText: pickText(aarti.lyrics, activeLang),
        };
    }, [aarti, activeLang]);

    const lyricsDynamicStyle = useMemo(() => {
        const baseFontSize = styles.lyricsText.fontSize ?? 16;
        const baseLineHeight = styles.lyricsText.lineHeight ?? 26;
        return {
            fontSize: Math.round(baseFontSize * fontScale),
            lineHeight: Math.round(baseLineHeight * fontScale),
        };
    }, [styles.lyricsText.fontSize, styles.lyricsText.lineHeight, fontScale]);

    const closeBtnStyle = useCallback(
        ({ pressed }: { pressed: boolean }) => [
            styles.closeBtn,
            pressed && styles.closeBtnPressed,
        ],
        [styles.closeBtn, styles.closeBtnPressed],
    );

    const isVisible = visible && Boolean(aarti);

    return (
        <Modal
            visible={isVisible}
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
                                style={closeBtnStyle}
                                accessibilityRole="button"
                                accessibilityLabel="Decrease text size"
                            >
                                <Text style={styles.closeBtnText}>A-</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleIncreaseFont}
                                style={closeBtnStyle}
                                accessibilityRole="button"
                                accessibilityLabel="Increase text size"
                            >
                                <Text style={styles.closeBtnText}>A+</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleRequestClose}
                                style={closeBtnStyle}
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
                                lyricsDynamicStyle,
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