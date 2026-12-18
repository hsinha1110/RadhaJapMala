import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    DrawerContentScrollView,
    createDrawerNavigator,
} from '@react-navigation/drawer';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { useTranslation } from 'react-i18next';

import { AboutUs, DivyaBhaktiYatra, Settings, YourProgress } from '@/screens';
import { Colors, ThemeType } from '@/styles/colors';
import { verticalScale } from '@/styles/scaling';
import DrawerHeaderBanner from '@/components/DrawerHeaderBanner/DrawerHeaderBanner';
import DrawerMenuIcon from '@/components/DrawerMenuIcon/DrawerMenuIcon';
import DrawerFooter from '@/components/DrawerFooter/DrawerFooter';
import BottomStack from '@/navigation/BottomStack';
import useDrawerStyles from '@/navigation/styles';
import { DRAWER_MENU_OPTIONS, TAB_SHORTCUT_MAP } from '@/constants/data';
import type { DrawerParamList } from './types';
import { DrawerNavRowProps } from './DrawerNavRowProps';

const Drawer = createDrawerNavigator<DrawerParamList>();

const SAFE_AREA_EDGES = ['left', 'bottom'] as const;
const CURVE_HEIGHT = verticalScale(22);
const ACTIVE_OPACITY = 0.78;
const DEFAULT_MENU_TITLE = 'मेनू';

interface CustomDrawerContentProps extends DrawerContentComponentProps {
    theme: ThemeType;
}

const DrawerNavRow = memo<DrawerNavRowProps>(
    ({ item, isActive, showDivider, iconColor, label, styles, onSelect }) => {
        const handlePress = useCallback(() => {
            onSelect(item.routeName);
        }, [onSelect, item.routeName]);

        return (
            <>
                <TouchableOpacity
                    style={[styles.navItem, isActive && styles.navItemActive]}
                    onPress={handlePress}
                    activeOpacity={ACTIVE_OPACITY}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                >
                    <View style={styles.navIcon}>
                        <DrawerMenuIcon name={item.key} color={iconColor} />
                    </View>

                    <Text
                        style={[styles.navLabel, isActive && styles.navLabelActive]}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {label}
                    </Text>

                    {isActive && <View style={styles.activeRightBar} />}
                </TouchableOpacity>

                {showDivider && <View style={styles.itemDivider} />}
            </>
        );
    },
);

DrawerNavRow.displayName = 'DrawerNavRow';

const CustomDrawerContent = memo<CustomDrawerContentProps>(
    ({ navigation, state, theme, ...rest }) => {
        const { t, i18n } = useTranslation();
        const insets = useSafeAreaInsets();
        const topInset = insets.top;

        const palette = Colors[theme] ?? Colors.light;
        const styles = useDrawerStyles(palette, topInset, CURVE_HEIGHT);

        const activeLanguage = i18n.resolvedLanguage || i18n.language || 'hi';
        const activeRouteName = state.routes[state.index]?.name;
        const routeNamesKey = state.routeNames.join('|');

        const handleSelectRoute = useCallback(
            (routeName: keyof DrawerParamList | string) => {
                navigation.closeDrawer();

                const targetTab = TAB_SHORTCUT_MAP[routeName];
                if (targetTab) {
                    navigation.navigate('Home', { screen: targetTab } as never);
                    return;
                }

                const routeSet = new Set(routeNamesKey.split('|'));
                if (routeSet.has(routeName)) {
                    navigation.navigate(routeName as never);
                    return;
                }

                navigation.getParent()?.navigate(routeName as never);
            },
            [navigation, routeNamesKey],
        );

        const menuTitle = useMemo(
            () =>
                String(
                    t('drawer.menu', {
                        lng: activeLanguage,
                        defaultValue: DEFAULT_MENU_TITLE,
                    }),
                ),
            [t, activeLanguage],
        );

        const menuItems = useMemo(
            () =>
                DRAWER_MENU_OPTIONS.map((item, index) => ({
                    item,
                    isActive: activeRouteName === item.routeName,
                    showDivider:
                        index < DRAWER_MENU_OPTIONS.length - 1 &&
                        activeRouteName !== item.routeName,
                    label: String(
                        t(item.labelKey, {
                            lng: activeLanguage,
                            defaultValue: item.fallbackLabel,
                        }),
                    ),
                })),
            [activeRouteName, activeLanguage, t],
        );

        return (
            <SafeAreaView style={styles.safeArea} edges={SAFE_AREA_EDGES}>
                <DrawerHeaderBanner
                    palette={palette}
                    topInset={topInset}
                    curveHeight={CURVE_HEIGHT}
                />

                <DrawerContentScrollView
                    {...rest}
                    style={{ backgroundColor: '#FFFFFF' }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionTitle} allowFontScaling={false}>
                            {menuTitle}
                        </Text>
                        <View style={styles.sectionLine} />
                    </View>

                    {menuItems.map(({ item, isActive, showDivider, label }) => (
                        <DrawerNavRow
                            key={item.key}
                            item={item}
                            isActive={isActive}
                            showDivider={showDivider}
                            iconColor={isActive ? palette.purple : palette.text}
                            label={label}
                            styles={styles}
                            onSelect={handleSelectRoute}
                        />
                    ))}
                </DrawerContentScrollView>

                <DrawerFooter palette={palette} />
            </SafeAreaView>
        );
    },
);

CustomDrawerContent.displayName = 'CustomDrawerContent';

const DrawerStack: React.FC = () => {
    const colorScheme = useColorScheme();
    const insets = useSafeAreaInsets();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;
    const styles = useDrawerStyles(palette, insets.top, CURVE_HEIGHT);

    const screenOptions = useMemo(
        () => ({
            headerShown: false,
            drawerType: 'front' as const,
            swipeEnabled: true,
            sceneStyle: styles.sceneStyle,
            drawerStyle: styles.drawerStyle,
            overlayColor: palette.blackOpacity60,
        }),
        [styles.sceneStyle, styles.drawerStyle, palette.blackOpacity60],
    );

    const renderDrawerContent = useCallback(
        (props: DrawerContentComponentProps) => (
            <CustomDrawerContent {...props} theme={theme} />
        ),
        [theme],
    );

    return (
        <Drawer.Navigator
            initialRouteName="Home"
            drawerContent={renderDrawerContent}
            screenOptions={screenOptions}
        >
            <Drawer.Screen name="Home" component={BottomStack} />
            <Drawer.Screen name="YourProgress" component={YourProgress} />
            <Drawer.Screen name="DivyaBhaktiYatra" component={DivyaBhaktiYatra} />
            <Drawer.Screen name="Settings" component={Settings} />
            <Drawer.Screen name="AboutUs" component={AboutUs} />
        </Drawer.Navigator>
    );
};

DrawerStack.displayName = 'DrawerStack';

export default memo(DrawerStack);