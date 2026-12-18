
import { memo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
} from 'react-native';

import {
    LanguageIcon,
    SpeakerWaveIcon,
    DevicePhoneMobileIcon,
    TrophyIcon,
    CloudArrowUpIcon,
    ShieldCheckIcon,
    InformationCircleIcon,
    ShareIcon,
} from 'react-native-heroicons/solid';

import { ChevronRightIcon } from 'react-native-heroicons/outline';

import { moderateScale } from '@/styles/scaling';
import type { SettingRowKey } from '@/navigation/types';
import type { SettingRowItemProps } from '@/components/SettingRowItem/SettingRowItemProps';

const ICON_SIZE = moderateScale(20);
const CHEVRON_SIZE = moderateScale(18);

const renderSettingIcon = (
    key: SettingRowKey,
    color: string,
) => {
    switch (key) {
        case 'language':
            return <LanguageIcon size={ICON_SIZE} color={color} />;

        case 'sound':
            return <SpeakerWaveIcon size={ICON_SIZE} color={color} />;

        case 'vibration':
            return <DevicePhoneMobileIcon size={ICON_SIZE} color={color} />;

        case 'goal':
            return <TrophyIcon size={ICON_SIZE} color={color} />;

        case 'backup':
            return <CloudArrowUpIcon size={ICON_SIZE} color={color} />;

        case 'privacy':
            return <ShieldCheckIcon size={ICON_SIZE} color={color} />;

        case 'about':
            return <InformationCircleIcon size={ICON_SIZE} color={color} />;

        case 'share':
            return <ShareIcon size={ICON_SIZE} color={color} />;

        default:
            return null;
    }
};

const SettingRowItem = ({
    rowKey,
    title,
    value,
    showDivider = false,
    iconColor,
    chevronColor,
    onPress,
    styles,
}: SettingRowItemProps) => {
    return (
        <>
            <TouchableOpacity
                style={styles.row}
                activeOpacity={0.75}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={title}
            >
                <View style={styles.rowLeft}>
                    <View style={styles.iconBox}>
                        {renderSettingIcon(rowKey, iconColor)}
                    </View>

                    <Text
                        style={styles.rowTitle}
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                </View>

                <View style={styles.rowRight}>
                    {value ? (
                        <Text
                            style={styles.rowValue}
                            numberOfLines={1}
                        >
                            {value}
                        </Text>
                    ) : null}

                    <ChevronRightIcon
                        size={CHEVRON_SIZE}
                        color={chevronColor}
                    />
                </View>
            </TouchableOpacity>

            {showDivider ? (
                <View style={styles.divider} />
            ) : null}
        </>
    );
};

SettingRowItem.displayName = 'SettingRowItem';

export default memo(SettingRowItem);
