import React, {
    memo,
    useCallback,
    useMemo,
    type ComponentType,
} from 'react';

import {
    View,
    Text,
    useColorScheme,
} from 'react-native';

import {
    useNavigationState,
    NavigationState,
} from '@react-navigation/native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { JapCounter, MalaMode, Mantra } from '@/screens';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { useBottomTabStyles } from './styles';
import AppSvgIcon from '@/components/AppSvgIcon/AppSvgIcon';
import { TAB_ITEMS } from '@/navigation/tabItems';
import { BottomTabParamList } from './types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const DEFAULT_ROUTE = 'HomeTab';

const HIDDEN_TAB_STYLE = {
    display: 'none' as const,
    width: 0,
    flex: 0,
};

const GRADIENT_START = { x: 0, y: 0.5 };
const GRADIENT_END = { x: 1, y: 0.5 };

const EMPTY_TAB_BUTTON = () => null;

const HIDDEN_SCREEN_OPTIONS = {
    tabBarButton: EMPTY_TAB_BUTTON,
    tabBarItemStyle: HIDDEN_TAB_STYLE,
};

type TabItem = (typeof TAB_ITEMS)[number];

interface TabIconProps {
    item: TabItem;
    focused: boolean;
    language: string;
    palette: AppColors;
    styles: ReturnType<typeof useBottomTabStyles>;
}

const selectActiveTabRouteName = (state: NavigationState): string => {
    const route = state.routes[state.index];

    return route?.name ? String(route.name) : DEFAULT_ROUTE;
};

const TabIcon = memo<TabIconProps>(
    ({ item, focused, language, palette, styles }) => {
        const { t } = useTranslation();

        const activeRouteName = useNavigationState(
            selectActiveTabRouteName,
        );

        const isSelected =
            focused ||
            (item.name === 'HomeTab' &&
                (activeRouteName === 'JapCounter' ||
                    activeRouteName === 'MalaMode')) ||
            (item.name === 'MantrasTab' &&
                activeRouteName === 'Mantra');

        const contentColor = isSelected
            ? palette.goldWaveStart
            : palette.headerSubtitleText;

        const label = t(item.labelKey, {
            lng: language,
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
                    allowFontScaling={false}
                >
                    {label}
                </Text>
            </View>
        );
    },
);

TabIcon.displayName = 'TabIcon';

const TabBarBackground = memo<{
    styles: ReturnType<typeof useBottomTabStyles>;
    gradientColors: string[];
}>(({ styles, gradientColors }) => (
    <View style={styles.gradientContainer}>
        <View style={styles.topGoldBorder} />

        <LinearGradient
            colors={gradientColors}
            start={GRADIENT_START}
            end={GRADIENT_END}
            style={styles.gradientFill}
        />
    </View>
));

TabBarBackground.displayName = 'TabBarBackground';

const BottomStack: React.FC = () => {
    const { i18n } = useTranslation();

    const colorScheme = useColorScheme();
    const insets = useSafeAreaInsets();

    const theme: ThemeType =
        colorScheme === 'dark' ? 'dark' : 'light';

    const language =
        i18n.resolvedLanguage || i18n.language || 'hi';

    const palette = (Colors[theme] ?? Colors.light) as AppColors;

    const styles = useBottomTabStyles(
        palette,
        language,
        insets.bottom,
    );

    const gradientColors = useMemo(
        () => [
            palette.headerGradStart,
            palette.headerGradMid,
            palette.headerGradEnd,
        ],
        [
            palette.headerGradStart,
            palette.headerGradMid,
            palette.headerGradEnd,
        ],
    );

    const renderTabBarBackground = useCallback(
        () => (
            <TabBarBackground
                styles={styles}
                gradientColors={gradientColors}
            />
        ),
        [styles, gradientColors],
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
            {TAB_ITEMS.map(item => {
                // TAB_ITEMS contains different screen prop types.
                // React Navigation supplies the actual navigation props.
                const ScreenComponent =
                    item.component as ComponentType<any>;

                return (
                    <Tab.Screen
                        key={item.name}
                        name={item.name}
                        component={ScreenComponent}
                        options={{
                            tabBarIcon: ({ focused }) => (
                                <TabIcon
                                    item={item}
                                    focused={focused}
                                    language={language}
                                    palette={palette}
                                    styles={styles}
                                />
                            ),
                        }}
                    />
                );
            })}

            <Tab.Screen
                name="JapCounter"
                component={JapCounter}
                options={HIDDEN_SCREEN_OPTIONS}
            />

            <Tab.Screen
                name="MalaMode"
                component={MalaMode}
                options={HIDDEN_SCREEN_OPTIONS}
            />

            <Tab.Screen
                name="Mantra"
                component={Mantra}
                options={HIDDEN_SCREEN_OPTIONS}
            />
        </Tab.Navigator>
    );
};

BottomStack.displayName = 'BottomStack';

export default memo(BottomStack);
