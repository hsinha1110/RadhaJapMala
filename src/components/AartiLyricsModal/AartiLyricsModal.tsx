
import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';

import { useTranslation } from 'react-i18next';

import useAartisStyles from '@/components/AartiLyricsModal/styles';

import type {
    AartiLangCode,
    AartiLyricsModalProps,
    LocalizedAartiText,
} from './AartiLyricsModalProps';

// Re-export types for other modules
export type {
    AartiLangCode,
    AartiLyricsModalProps,
    AartiDataItem,
    LocalizedAartiText,
} from './AartiLyricsModalProps';

const SUPPORTED_LANGS = new Set<AartiLangCode>([
    'hi',
    'en',
    'mr',
    'gu',
    'bn',
    'ta',
]);

export const normalizeAartiLang = (
    lng?: string,
): AartiLangCode => {
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase() as AartiLangCode;

    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const pickText = (
    content: Partial<LocalizedAartiText> | undefined,
    lang: AartiLangCode,
): string => {
    if (!content) {
        return '';
    }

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
    lang: propLang,
    language: propLanguage,
    theme,
    closeLabel,
    onClose,
}) => {
    const { i18n } = useTranslation();

    const explicitLang = propLang ?? propLanguage;

    const resolvedLang = useMemo(
        () =>
            normalizeAartiLang(
                explicitLang ||
                i18n.resolvedLanguage ||
                i18n.language ||
                'hi',
            ),
        [
            explicitLang,
            i18n.resolvedLanguage,
            i18n.language,
        ],
    );

    const [activeLang, setActiveLang] =
        useState<AartiLangCode>(resolvedLang);

    useEffect(() => {
        setActiveLang(prev =>
            prev === resolvedLang ? prev : resolvedLang,
        );
    }, [resolvedLang]);

    useEffect(() => {
        if (explicitLang) {
            return;
        }

        const handleLangChange = (lng?: string) => {
            const next = normalizeAartiLang(
                lng ||
                i18n.resolvedLanguage ||
                i18n.language ||
                'hi',
            );

            setActiveLang(prev =>
                prev === next ? prev : next,
            );
        };

        i18n.on('languageChanged', handleLangChange);

        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n, explicitLang]);

    const styles = useAartisStyles(activeLang, theme);

    const [fontScale, setFontScale] = useState(1);

    useEffect(() => {
        if (visible && aarti) {
            setFontScale(1);
        }
    }, [visible, aarti]);

    const handleDecreaseFont = useCallback(() => {
        setFontScale(prev =>
            Math.max(
                FONT_SCALE_MIN,
                Number((prev - FONT_SCALE_STEP).toFixed(2)),
            ),
        );
    }, []);

    const handleIncreaseFont = useCallback(() => {
        setFontScale(prev =>
            Math.min(
                FONT_SCALE_MAX,
                Number((prev + FONT_SCALE_STEP).toFixed(2)),
            ),
        );
    }, []);

    const handleRequestClose = useCallback(() => {
        setFontScale(1);
        onClose();
    }, [onClose]);

    const {
        titleText,
        summaryText,
        lyricsText,
    } = useMemo(() => {
        if (!aarti) {
            return {
                titleText: '',
                summaryText: '',
                lyricsText: '',
            };
        }

        return {
            titleText: pickText(aarti.title, activeLang),
            summaryText: pickText(aarti.summary, activeLang),
            lyricsText: pickText(aarti.lyrics, activeLang),
        };
    }, [aarti, activeLang]);

    const lyricsDynamicStyle = useMemo(() => {
        const baseFontSize =
            styles.lyricsText.fontSize ?? 16;

        const baseLineHeight =
            styles.lyricsText.lineHeight ?? 26;

        return {
            fontSize: Math.round(
                baseFontSize * fontScale,
            ),
            lineHeight: Math.round(
                baseLineHeight * fontScale,
            ),
        };
    }, [
        styles.lyricsText.fontSize,
        styles.lyricsText.lineHeight,
        fontScale,
    ]);

    const closeBtnStyle = useCallback(
        ({ pressed }: { pressed: boolean }) => [
            styles.closeBtn,
            pressed && styles.closeBtnPressed,
        ],
        [
            styles.closeBtn,
            styles.closeBtnPressed,
        ],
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
                        <Text
                            style={styles.modalTitle}
                            numberOfLines={2}
                            allowFontScaling={false}
                        >
                            {titleText}
                        </Text>

                        <View style={styles.controlsRow}>
                            <Pressable
                                onPress={handleDecreaseFont}
                                style={closeBtnStyle}
                                accessibilityRole="button"
                                accessibilityLabel="Decrease text size"
                            >
                                <Text
                                    style={styles.closeBtnText}
                                    allowFontScaling={false}
                                >
                                    A-
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={handleIncreaseFont}
                                style={closeBtnStyle}
                                accessibilityRole="button"
                                accessibilityLabel="Increase text size"
                            >
                                <Text
                                    style={styles.closeBtnText}
                                    allowFontScaling={false}
                                >
                                    A+
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={handleRequestClose}
                                style={closeBtnStyle}
                                accessibilityRole="button"
                                accessibilityLabel={closeLabel}
                            >
                                <Text
                                    style={styles.closeBtnText}
                                    allowFontScaling={false}
                                >
                                    {closeLabel}
                                </Text>
                            </Pressable>
                        </View>
                    </View>

                    <ScrollView
                        style={styles.modalScroll}
                        contentContainerStyle={
                            styles.modalScrollContent
                        }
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

AartiLyricsModal.displayName = 'AartiLyricsModal';

export default memo(AartiLyricsModal);
