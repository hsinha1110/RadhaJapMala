import React, { memo } from 'react';
import {
    View,
    Text,
    Modal,
    Pressable,
    TouchableOpacity,
} from 'react-native';
import { XMarkIcon } from 'react-native-heroicons/outline';

import { ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import useLanguageSelectModalStyles from './styles';

export interface LanguageOptionItem {
    code: string;
    label: string;
    subtitle?: string;
}

export interface LanguageSelectModalProps {
    visible: boolean;
    title: string;
    options: ReadonlyArray<LanguageOptionItem>;
    selectedLanguage: string;
    theme: ThemeType;
    closeIconColor: string;
    onSelect: (code: string) => void;
    onClose: () => void;
}

const LanguageSelectModal: React.FC<LanguageSelectModalProps> = ({
    visible,
    title,
    options,
    selectedLanguage,
    theme,
    closeIconColor,
    onSelect,
    onClose,
}) => {
    const styles = useLanguageSelectModalStyles(theme, selectedLanguage);
    const activeBaseLang = (selectedLanguage || 'hi').split('-')[0];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.modalBackdrop} onPress={onClose}>
                <Pressable style={styles.modalCard} onPress={() => { }}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{title}</Text>
                        <TouchableOpacity
                            onPress={onClose}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <XMarkIcon
                                size={moderateScale(20)}
                                color={closeIconColor}
                            />
                        </TouchableOpacity>
                    </View>

                    {options.map(option => {
                        const isSelected = activeBaseLang === option.code;
                        return (
                            <TouchableOpacity
                                key={option.code}
                                style={[
                                    styles.languageOptionRow,
                                    isSelected && styles.languageOptionRowSelected,
                                ]}
                                activeOpacity={0.75}
                                onPress={() => onSelect(option.code)}
                            >
                                <View style={styles.languageOptionLeft}>
                                    <Text
                                        style={[
                                            styles.languageOptionText,
                                            isSelected && styles.languageOptionTextSelected,
                                        ]}
                                    >
                                        {option.label}
                                    </Text>
                                    {!!option.subtitle && (
                                        <Text style={styles.languageSubtitleText}>
                                            {option.subtitle}
                                        </Text>
                                    )}
                                </View>

                                <View
                                    style={[
                                        styles.radioOuter,
                                        isSelected && styles.radioOuterSelected,
                                    ]}
                                >
                                    {isSelected && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default memo(LanguageSelectModal);