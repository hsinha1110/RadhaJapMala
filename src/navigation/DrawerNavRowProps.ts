import { DRAWER_MENU_OPTIONS } from "@/constants/data";
import useDrawerStyles from "./styles";
import { DrawerParamList } from "./types";

type DrawerStyles = ReturnType<typeof useDrawerStyles>;

export interface DrawerNavRowProps {
    item: (typeof DRAWER_MENU_OPTIONS)[number];
    isActive: boolean;
    showDivider: boolean;
    iconColor: string;
    label: string;
    styles: DrawerStyles;
    onSelect: (routeName: keyof DrawerParamList | string) => void;
}