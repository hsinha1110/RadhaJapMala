import { AppColors } from "@/styles/colors";

export interface DiaryEntryModalStyles {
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

export interface DiaryEntryModalProps {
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
