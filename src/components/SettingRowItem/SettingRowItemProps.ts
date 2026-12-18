
import type {
    StyleProp,
    ViewStyle,
    TextStyle,
} from 'react-native';

import type { SettingRowKey } from '@/navigation/types';

export interface SettingRowItemStyles {
    readonly row: StyleProp<ViewStyle>;
    readonly rowLeft: StyleProp<ViewStyle>;
    readonly iconBox: StyleProp<ViewStyle>;
    readonly rowTitle: StyleProp<TextStyle>;
    readonly rowRight: StyleProp<ViewStyle>;
    readonly rowValue: StyleProp<TextStyle>;
    readonly divider: StyleProp<ViewStyle>;
}

export interface SettingRowItemProps {
    readonly rowKey: SettingRowKey;
    readonly title: string;
    readonly value?: string;
    readonly showDivider?: boolean;
    readonly iconColor: string;
    readonly chevronColor: string;
    readonly onPress: () => void;
    readonly styles: SettingRowItemStyles;
}
