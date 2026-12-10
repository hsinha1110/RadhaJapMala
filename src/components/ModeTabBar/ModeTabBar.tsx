import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import useModeTabBarStyles from '@/components/ModeTabBar/useModeTabBarStyles';
import { ModeTabBarProps } from '@/navigation/types';


const ModeTabBar: React.FC<ModeTabBarProps> = ({
    tabs,
    activeTab,
    theme,
    language,
    onChangeTab,
}) => {
    const styles = useModeTabBarStyles(theme, language);

    return (
        <View style={styles.container}>
            {tabs.map(tab => {
                const isActive = activeTab === tab.key;
                return (
                    <TouchableOpacity
                        key={tab.key}
                        style={[styles.tabButton, isActive && styles.tabButtonActive]}
                        activeOpacity={0.8}
                        onPress={() => onChangeTab(tab.key)}
                    >
                        <Text
                            style={[styles.tabText, isActive && styles.tabTextActive]}
                            numberOfLines={1}
                        >
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

export default memo(ModeTabBar);