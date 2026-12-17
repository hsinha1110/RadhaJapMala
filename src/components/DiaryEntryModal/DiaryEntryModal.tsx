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
import { AppColors } from '@/styles/colors';

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'mr' | 'gu' | 'ta';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
    'hi',
    'en',
    'bn',
    'mr',
    'gu',
    'ta',
];

export const normalizeLanguage = (lang?: string): SupportedLanguage => {
    const base = (lang || 'hi').toLowerCase().split(/[-_]/)[0];
    if (SUPPORTED_LANGUAGES.includes(base as SupportedLanguage)) {
        return base as SupportedLanguage;
    }
    return 'hi';
};

interface DiaryEntryModalStyles {
    modalBackdrop: any;
    modalCard: any;
    modalTitle: any;
    bodyText: any;
    inputBox: any;
    modalActions: any;
    cancelBtn: any;
    cancelText: any;
    saveBtnWrap: any;
}

interface DiaryEntryModalProps {
    visible: boolean;
    noteInput: string;
    isSaving: boolean;
    palette: AppColors;
    styles: DiaryEntryModalStyles;
    language?: string;
    onChangeNote: (text: string) => void;
    onClose: () => void;
    onSave: () => void;
}

const DiaryEntryModal: React.FC<DiaryEntryModalProps> = ({
    visible,
    noteInput,
    isSaving,
    palette,
    styles,
    language,
    onChangeNote,
    onClose,
    onSave,
}) => {
    const { t, i18n } = useTranslation();

    const currentLang = useMemo(
        () => normalizeLanguage(language || i18n.language),
        [language, i18n.language],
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

    const handleSavePress = useCallback(() => {
        if (!noteInput.trim() || isSaving) {
            return;
        }
        onSave();
    }, [noteInput, isSaving, onSave]);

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
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={{ width: '100%' }}
                    >
                        <TouchableWithoutFeedback onPress={() => undefined}>
                            <View style={styles.modalCard}>
                                <Text style={styles.modalTitle}>
                                    {tr('diary.newEntryTitle', 'नई डायरी प्रविष्टि')}
                                </Text>

                                <TextInput
                                    value={noteInput}
                                    onChangeText={onChangeNote}
                                    placeholder={tr(
                                        'diary.notePlaceholder',
                                        'आज का भाव, जप अनुभव या संकल्प लिखें...',
                                    )}
                                    placeholderTextColor={palette.gray600}
                                    multiline
                                    editable={!isSaving}
                                    style={[styles.bodyText, styles.inputBox]}
                                />

                                <View style={styles.modalActions}>
                                    <TouchableOpacity
                                        onPress={handleCancelPress}
                                        disabled={isSaving}
                                        style={styles.cancelBtn}
                                        accessibilityRole="button"
                                    >
                                        <Text style={styles.cancelText}>
                                            {tr('common.cancel', 'रद्द करें')}
                                        </Text>
                                    </TouchableOpacity>

                                    <View style={styles.saveBtnWrap}>
                                        <PrimaryButton
                                            title={tr('diary.saveNote', 'सेव करें')}
                                            onPress={handleSavePress}
                                            disabled={!noteInput.trim() || isSaving}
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