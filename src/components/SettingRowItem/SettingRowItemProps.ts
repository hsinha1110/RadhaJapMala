import { SettingRowKey } from "@/navigation/types";

export interface SettingRowItemProps {
    rowKey: SettingRowKey;
    title: string;
    value?: string;
    showDivider?: boolean;
    iconColor: string;
    chevronColor: string;
    onPress: () => void;
    styles: {
        row: any;
        rowLeft: any;
        iconBox: any;
        rowTitle: any;
        rowRight: any;
        rowValue: any;
        divider: any;
    };
}