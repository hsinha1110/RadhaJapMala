import { TextStyle, ViewStyle } from 'react-native';
import { AppColors } from '@/styles/colors';

export interface DiaryEntryModalStyles {
    modalBackdrop: ViewStyle;
    modalCard: ViewStyle;
    modalTitle: TextStyle;
    bodyText: TextStyle;
    inputBox: ViewStyle;
    modalActions: ViewStyle;
    cancelBtn: ViewStyle;
    cancelText: TextStyle;
    saveBtnWrap: ViewStyle;
}

export interface DiaryEntryModalProps {
    visible: boolean;
    noteInput: string;
    isSaving: boolean;
    palette: AppColors;
    styles: DiaryEntryModalStyles;
    lang?: string;
    language?: string;
    onChangeNote: (text: string) => void;
    onClose: () => void;
    onSave: () => void;
}