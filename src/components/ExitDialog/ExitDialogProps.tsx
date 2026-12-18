export interface ExitDialogProps {
    visible: boolean;
    onCancel: () => void;
    onConfirmExit: () => void;
    title?: string;
    message?: string;
    cancelLabel?: string;
    confirmLabel?: string;
    lang?: string;
    language?: string;
}