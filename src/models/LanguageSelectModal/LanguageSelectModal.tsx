
import { memo, useCallback, useMemo } from 'react';

import {
    View,
    Text,
    Modal,
    Pressable,
    TouchableOpacity,
} from 'react-native';

import { XMarkIcon } from 'react-native-heroicons/outline';

import type { ThemeType } from '@/styles/colors';

import { moderateScale } from '@/styles/scaling';

import useLanguageSelectModalStyles from './styles';

export interface LanguageOptionItem {
    readonly code: string;
    readonly label: string;
    readonly subtitle?: string;
}

export interface LanguageSelectModalProps {
    readonly visible: boolean;
    readonly title: string;
    readonly options: ReadonlyArray<LanguageOptionItem>;
    readonly selectedLanguage: string;
    readonly theme: ThemeType;
    readonly closeIconColor: string;
    readonly onSelect: (code: string) => void;
    readonly onClose: () => void;
}

const CLOSE_ICON_SIZE = moderateScale(20);

const CLOSE_HIT_SLOP = {
    top: 8,
    bottom: 8,
    left: 8,
    right: 8,
};

const LanguageSelectModal = ({
    visible,
    title,
    options,
    selectedLanguage,
    theme,
    closeIconColor,
    onSelect,
    onClose,
}: LanguageSelectModalProps) => {
    const styles = useLanguageSelectModalStyles(
        theme,
        selectedLanguage,
    );

    const activeBaseLang = useMemo(
        () => (selectedLanguage || 'hi').split('-')[0].toLowerCase(),
        [selectedLanguage],
    );

    const handleBackdropPress = useCallback(() => {
        onClose();
    }, [onClose]);

    const handleCardPress = useCallback(() => {
        // Prevent backdrop press from closing the modal.
    }, []);

    const handleClosePress = useCallback(() => {
        onClose();
    }, [onClose]);

    const handleLanguageSelect = useCallback(
        (code: string) => {
            onSelect(code);
        },
        [onSelect],
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable
                style={styles.modalBackdrop}
                onPress={handleBackdropPress}
            >
                <Pressable
                    style={styles.modalCard}
                    onPress={handleCardPress}
                >
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>
                            {title}
                        </Text>

                        <TouchableOpacity
                            onPress={handleClosePress}
                            hitSlop={CLOSE_HIT_SLOP}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel="Close language selection"
                        >
                            <XMarkIcon
                                size={CLOSE_ICON_SIZE}
                                color={closeIconColor}
                            />
                        </TouchableOpacity>
                    </View>

                    {options.map(option => {
                        const isSelected =
                            activeBaseLang ===
                            option.code.toLowerCase();

                        return (
                            <TouchableOpacity
                                key={option.code}
                                style={[
                                    styles.languageOptionRow,
                                    isSelected &&
                                    styles.languageOptionRowSelected,
                                ]}
                                activeOpacity={0.75}
                                onPress={() =>
                                    handleLanguageSelect(option.code)
                                }
                                accessibilityRole="radio"
                                accessibilityState={{
                                    checked: isSelected,
                                }}
                                accessibilityLabel={option.label}
                                accessibilityHint={option.subtitle}
                            >
                                <View
                                    style={styles.languageOptionLeft}
                                >
                                    <Text
                                        style={[
                                            styles.languageOptionText,
                                            isSelected &&
                                            styles.languageOptionTextSelected,
                                        ]}
                                    >
                                        {option.label}
                                    </Text>

                                    {!!option.subtitle && (
                                        <Text
                                            style={styles.languageSubtitleText}
                                        >
                                            {option.subtitle}
                                        </Text>
                                    )}
                                </View>

                                <View
                                    style={[
                                        styles.radioOuter,
                                        isSelected &&
                                        styles.radioOuterSelected,
                                    ]}
                                >
                                    {isSelected && (
                                        <View
                                            style={styles.radioInner}
                                        />
                                    )}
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
