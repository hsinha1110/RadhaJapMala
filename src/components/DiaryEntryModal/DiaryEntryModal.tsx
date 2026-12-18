import React, { memo, useCallback, useMemo } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import { DiaryEntryModalProps } from '@/components/DiaryEntryModal/DiaryEntryModalProps';

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'mr' | 'gu' | 'ta';

export const SUPPORTED_LANGUAGES = new Set<SupportedLanguage>([
    'hi',
    'en',
    'bn',
    'mr',
    'gu',
    'ta',
]);

export const normalizeLanguage = (lang?: string): SupportedLanguage => {
    const base = (lang || 'hi').toLowerCase().split(/[-_]/)[0] as SupportedLanguage;
    return SUPPORTED_LANGUAGES.has(base) ? base : 'hi';
};

const KEYBOARD_AVOIDING_STYLE = { width: '100%' as const };
const NOOP_PRESS = () => undefined;
const KEYBOARD_BEHAVIOR = Platform.OS === 'ios' ? ('padding' as const) : undefined;

const DiaryEntryModal: React.FC<DiaryEntryModalProps> = ({
    visible,
    noteInput,
    isSaving,
    palette,
    styles,
    lang,
    language,
    onChangeNote,
    onClose,
    onSave,
}) => {
    const { t, i18n } = useTranslation();

    const currentLang = useMemo(
        () =>
            normalizeLanguage(
                lang ||
                language ||
                i18n.resolvedLanguage ||
                i18n.language ||
                'hi',
            ),
        [lang, language, i18n.resolvedLanguage, i18n.language],
    );

    const tr = useCallback(
        (key: string, defaultValue: string): string =>
            String(t(key, { lng: currentLang, defaultValue })),
        [t, currentLang],
    );

    const handleRequestClose = useCallback(() => {
        if (!isSaving) {
            onClose();
        }
    }, [isSaving, onClose]);

    const handleCancelPress = useCallback(() => {
        if (!isSaving) {
            onChangeNote('');
            onClose();
        }
    }, [isSaving, onChangeNote, onClose]);

    const isNoteEmpty = !noteInput.trim();
    const isSaveDisabled = isNoteEmpty || isSaving;

    const handleSavePress = useCallback(() => {
        if (isSaveDisabled) {
            return;
        }
        onSave();
    }, [isSaveDisabled, onSave]);

    const titleText = tr('diary.newEntryTitle', 'नई डायरी प्रविष्टि');
    const placeholderText = tr(
        'diary.notePlaceholder',
        'आज का भाव, जप अनुभव या संकल्प लिखें...',
    );
    const cancelText = tr('common.cancel', 'रद्द करें');
    const saveText = tr('diary.saveNote', 'सेव करें');

    const inputStyles = useMemo(
        () => [styles.bodyText, styles.inputBox],
        [styles.bodyText, styles.inputBox],
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleRequestClose}
        >
            <TouchableWithoutFeedback onPress={handleRequestClose}>
                <View style={styles.modalBackdrop}>
                    <KeyboardAvoidingView
                        behavior={KEYBOARD_BEHAVIOR}
                        style={KEYBOARD_AVOIDING_STYLE}
                    >
                        <TouchableWithoutFeedback onPress={NOOP_PRESS}>
                            <View style={styles.modalCard}>
                                <Text
                                    style={styles.modalTitle}
                                    allowFontScaling={false}
                                >
                                    {titleText}
                                </Text>

                                <TextInput
                                    value={noteInput}
                                    onChangeText={onChangeNote}
                                    placeholder={placeholderText}
                                    placeholderTextColor={palette.gray600}
                                    multiline
                                    editable={!isSaving}
                                    allowFontScaling={false}
                                    style={inputStyles}
                                />

                                <View style={styles.modalActions}>
                                    <TouchableOpacity
                                        onPress={handleCancelPress}
                                        disabled={isSaving}
                                        style={styles.cancelBtn}
                                        accessibilityRole="button"
                                        accessibilityLabel={cancelText}
                                    >
                                        <Text
                                            style={styles.cancelText}
                                            allowFontScaling={false}
                                        >
                                            {cancelText}
                                        </Text>
                                    </TouchableOpacity>

                                    <View style={styles.saveBtnWrap}>
                                        <PrimaryButton
                                            title={saveText}
                                            onPress={handleSavePress}
                                            disabled={isSaveDisabled}
                                            loading={isSaving}
                                        />
                                    </View>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </KeyboardAvoidingView>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

export default memo(DiaryEntryModal);