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
        <View style={styles.outerWrapper}>
            <View style={styles.container}>
                {tabs.map((tab, index) => {
                    const isActive = activeTab === tab.key;
                    const showDivider =
                        index < tabs.length - 1 &&
                        !isActive &&
                        activeTab !== tabs[index + 1]?.key;

                    return (
                        <React.Fragment key={tab.key}>
                            <TouchableOpacity
                                style={[
                                    styles.tabButton,
                                    isActive && styles.tabButtonActive,
                                ]}
                                activeOpacity={0.85}
                                onPress={() => onChangeTab(tab.key)}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        isActive && styles.tabTextActive,
                                    ]}
                                    numberOfLines={1}
                                >
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>

                            {showDivider ? <View style={styles.divider} /> : null}
                        </React.Fragment>
                    );
                })}
            </View>
        </View>
    );
};

export default memo(ModeTabBar);