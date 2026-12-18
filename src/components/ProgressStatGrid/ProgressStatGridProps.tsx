import { ProgressIconName } from "@/navigation/types";

export interface ProgressStatItem {
    icon: ProgressIconName;
    value: string | number;
    label: string;
}

export interface ProgressStatGridProps {
    items: ReadonlyArray<ProgressStatItem>;
    styles: any;
}