import React, { memo, useCallback } from 'react';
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
    onChangeNote,
    onClose,
    onSave,
}) => {
    const { t } = useTranslation();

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
                                    {t('diary.newEntryTitle', {
                                        defaultValue: 'नई डायरी प्रविष्टि',
                                    })}
                                </Text>

                                <TextInput
                                    value={noteInput}
                                    onChangeText={onChangeNote}
                                    placeholder={t('diary.notePlaceholder', {
                                        defaultValue: 'आज का भाव, जप अनुभव या संकल्प लिखें...',
                                    })}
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
                                            {t('common.cancel', { defaultValue: 'रद्द करें' })}
                                        </Text>
                                    </TouchableOpacity>

                                    <View style={styles.saveBtnWrap}>
                                        <PrimaryButton
                                            title={t('diary.saveNote', { defaultValue: 'सेव करें' })}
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