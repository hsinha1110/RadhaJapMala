
import { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';

import useModeTabBarStyles from '@/components/ModeTabBar/useModeTabBarStyles';
import {
    ModeTabBarProps,
    normalizeLang,
} from '@/navigation/types';

type ModeTabBarExtendedProps = ModeTabBarProps & {
    lang?: string;
};

type TabKey = ModeTabBarProps['tabs'][number]['key'];

type TabItemProps = {
    tab: ModeTabBarProps['tabs'][number];
    isActive: boolean;
    showDivider: boolean;
    styles: ReturnType<typeof useModeTabBarStyles>;
    onPressTab: (key: TabKey) => void;
};

const TabItem = memo(
    ({
        tab,
        isActive,
        showDivider,
        styles,
        onPressTab,
    }: TabItemProps) => {
        const handlePress = useCallback(() => {
            onPressTab(tab.key);
        }, [onPressTab, tab.key]);

        return (
            <>
                <TouchableOpacity
                    style={[
                        styles.tabButton,
                        isActive && styles.tabButtonActive,
                    ]}
                    activeOpacity={0.85}
                    onPress={handlePress}
                >
                    <Text
                        style={[
                            styles.tabText,
                            isActive && styles.tabTextActive,
                        ]}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {tab.label}
                    </Text>
                </TouchableOpacity>

                {showDivider ? (
                    <View style={styles.divider} />
                ) : null}
            </>
        );
    },
);

TabItem.displayName = 'TabItem';

const ModeTabBar = ({
    tabs,
    activeTab,
    theme,
    language,
    lang,
    onChangeTab,
}: ModeTabBarExtendedProps) => {
    const { i18n } = useTranslation();

    const resolvedLang = normalizeLang(
        lang ||
        language ||
        i18n.resolvedLanguage ||
        i18n.language ||
        'hi',
    );

    const styles = useModeTabBarStyles(theme, resolvedLang);

    const handlePressTab = useCallback(
        (key: TabKey) => {
            onChangeTab(key);
        },
        [onChangeTab],
    );

    const lastIndex = tabs.length - 1;

    return (
        <View style={styles.outerWrapper}>
            <View style={styles.container}>
                {tabs.map((tab, index) => {
                    const isActive = activeTab === tab.key;

                    const showDivider =
                        index < lastIndex &&
                        !isActive &&
                        activeTab !== tabs[index + 1]?.key;

                    return (
                        <TabItem
                            key={tab.key}
                            tab={tab}
                            isActive={isActive}
                            showDivider={showDivider}
                            styles={styles}
                            onPressTab={handlePressTab}
                        />
                    );
                })}
            </View>
        </View>
    );
};

ModeTabBar.displayName = 'ModeTabBar';

export default memo(ModeTabBar);
