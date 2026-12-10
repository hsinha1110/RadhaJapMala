import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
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
import { SettingRowKey } from '@/navigation/types';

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

const renderSettingIcon = (key: SettingRowKey, color: string) => {
    const size = moderateScale(20);
    switch (key) {
        case 'language':
            return <LanguageIcon size={size} color={color} />;
        case 'sound':
            return <SpeakerWaveIcon size={size} color={color} />;
        case 'vibration':
            return <DevicePhoneMobileIcon size={size} color={color} />;
        case 'goal':
            return <TrophyIcon size={size} color={color} />;
        case 'backup':
            return <CloudArrowUpIcon size={size} color={color} />;
        case 'privacy':
            return <ShieldCheckIcon size={size} color={color} />;
        case 'about':
            return <InformationCircleIcon size={size} color={color} />;
        case 'share':
            return <ShareIcon size={size} color={color} />;
    }
};

const SettingRowItem: React.FC<SettingRowItemProps> = ({
    rowKey,
    title,
    value,
    showDivider = false,
    iconColor,
    chevronColor,
    onPress,
    styles,
}) => {
    return (
        <>
            <TouchableOpacity
                style={styles.row}
                activeOpacity={0.75}
                onPress={onPress}
            >
                <View style={styles.rowLeft}>
                    <View style={styles.iconBox}>
                        {renderSettingIcon(rowKey, iconColor)}
                    </View>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                        {title}
                    </Text>
                </View>

                <View style={styles.rowRight}>
                    {!!value && (
                        <Text style={styles.rowValue} numberOfLines={1}>
                            {value}
                        </Text>
                    )}
                    <ChevronRightIcon
                        size={moderateScale(18)}
                        color={chevronColor}
                    />
                </View>
            </TouchableOpacity>

            {showDivider && <View style={styles.divider} />}
        </>
    );
};

export default memo(SettingRowItem);