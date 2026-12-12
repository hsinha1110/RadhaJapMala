import React, { useCallback, useMemo } from 'react';
import { View, Text, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigationState } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

import { JapCounter, MalaMode } from '@/screens';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { useBottomTabStyles } from './styles';
import AppSvgIcon from '@/components/AppSvgIcon/AppSvgIcon';
import { TAB_ITEMS } from '@/constants/data';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomTabParamList } from './types';
const Tab = createBottomTabNavigator<BottomTabParamList>();
const BottomStack: React.FC = () => {
    const { t, i18n } = useTranslation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const insets = useSafeAreaInsets();
    const language = i18n.resolvedLanguage || i18n.language || 'hi';

    const palette: AppColors = Colors[theme] ?? Colors.light;
    const styles = useBottomTabStyles(palette, language, insets.bottom);

    const activeTabRouteName = useNavigationState(state => {
        if (!state || !Array.isArray(state.routes) || state.index == null) {
            return 'HomeTab';
        }
        return state.routes[state.index]?.name ?? 'HomeTab';
    });

    const gradientColors = useMemo(
        () => [
            palette.headerGradStart,
            palette.headerGradMid,
            palette.headerGradEnd,
        ],
        [palette.headerGradStart, palette.headerGradMid, palette.headerGradEnd],
    );

    const renderTabBarBackground = useCallback(
        () => (
            <View style={styles.gradientContainer}>
                <View style={styles.topGoldBorder} />
                <LinearGradient
                    colors={gradientColors}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.gradientFill}
                />
            </View>
        ),
        [
            styles.gradientContainer,
            styles.topGoldBorder,
            styles.gradientFill,
            gradientColors,
        ],
    );

    const screenOptions = useMemo(
        () => ({
            headerShown: false,
            tabBarShowLabel: false,
            tabBarStyle: styles.tabBar,
            tabBarHideOnKeyboard: true,
            tabBarBackground: renderTabBarBackground,
        }),
        [styles.tabBar, renderTabBarBackground],
    );

    return (
        <Tab.Navigator
            initialRouteName="HomeTab"
            screenOptions={screenOptions}
        >
            {TAB_ITEMS.map(item => (
                <Tab.Screen
                    key={item.name}
                    name={item.name}
                    component={item.component}
                    options={{
                        tabBarIcon: ({ focused }: { focused: boolean }) => {
                            const isSelected =
                                focused ||
                                (item.name === 'HomeTab' &&
                                    activeTabRouteName === 'JapCounter');

                            const contentColor = isSelected
                                ? palette.goldWaveStart
                                : palette.headerSubtitleText;
                            const label = t(item.labelKey, {
                                defaultValue: item.fallbackLabel,
                            });

                            return (
                                <View
                                    style={[
                                        styles.tabItemBox,
                                        isSelected && styles.tabItemBoxActive,
                                    ]}
                                >
                                    <AppSvgIcon
                                        name={item.icon}
                                        color={contentColor}
                                    />
                                    <Text
                                        style={[
                                            styles.tabLabel,
                                            isSelected && styles.tabLabelActive,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {label}
                                    </Text>
                                </View>
                            );
                        },
                    }}
                />
            ))}

            <Tab.Screen
                name="JapCounter"
                component={JapCounter}
                options={{
                    tabBarButton: () => null,
                    tabBarItemStyle: {
                        display: 'none',
                        width: 0,
                        flex: 0,
                    },
                }}
            />
            <Tab.Screen
                name="MalaMode"
                component={MalaMode}
                options={{
                    tabBarButton: () => null,
                    tabBarItemStyle: {
                        display: 'none',
                        width: 0,
                        flex: 0,
                    },
                }}
            />
        </Tab.Navigator>
    );
};

export default BottomStack;