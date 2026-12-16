import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, useColorScheme } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    DrawerContentScrollView,
    DrawerContentComponentProps,
    createDrawerNavigator,
} from '@react-navigation/drawer';
import { useTranslation } from 'react-i18next';
import {
    AboutUs,
    DivyaBhaktiYatra,
    Settings,
    YourProgress,
} from '@/screens';
import { Colors, ThemeType } from '@/styles/colors';
import { verticalScale } from '@/styles/scaling';
import DrawerHeaderBanner from '@/components/DrawerHeaderBanner/DrawerHeaderBanner';
import DrawerMenuIcon from '@/components/DrawerMenuIcon/DrawerMenuIcon';
import DrawerFooter from '@/components/DrawerFooter/DrawerFooter';
import BottomStack from '@/navigation/BottomStack';
import useDrawerStyles from '@/navigation/styles';
import { DRAWER_MENU_OPTIONS, TAB_SHORTCUT_MAP } from '@/constants/data';
import { DrawerParamList } from './types';

const Drawer = createDrawerNavigator<DrawerParamList>();

const CustomDrawerContent: React.FC<
    DrawerContentComponentProps & { theme: ThemeType }
> = memo(({ navigation, state, theme, ...rest }) => {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const palette = Colors[theme] ?? Colors.light;
    const curveHeight = verticalScale(22);
    const styles = useDrawerStyles(palette, insets.top, curveHeight);
    const activeRouteName = state.routes[state.index]?.name;

    const handleSelectRoute = useCallback(
        (routeName: keyof DrawerParamList | string) => {
            navigation.closeDrawer();

            const targetTab = TAB_SHORTCUT_MAP[routeName];
            if (targetTab) {
                navigation.navigate('Home', { screen: targetTab } as never);
                return;
            }

            if ((state.routeNames as string[]).includes(routeName)) {
                navigation.navigate(routeName as never);
                return;
            }

            const parentNav = navigation.getParent() as
                | { navigate?: (name: string) => void }
                | undefined;
            parentNav?.navigate?.(routeName);
        },
        [navigation, state.routeNames],
    );

    const renderDrawerContent = useCallback(
        () => (
            <DrawerContentScrollView
                {...rest}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>
                        {t('drawer.menu', { defaultValue: 'मेनू' })}
                    </Text>
                    <View style={styles.sectionLine} />
                </View>

                {DRAWER_MENU_OPTIONS.map((item, idx) => {
                    const isActive = activeRouteName === item.routeName;
                    const showDivider = idx < DRAWER_MENU_OPTIONS.length - 1 && !isActive;

                    return (
                        <React.Fragment key={item.key}>
                            <TouchableOpacity
                                style={[styles.navItem, isActive && styles.navItemActive]}
                                onPress={() => handleSelectRoute(item.routeName)}
                                activeOpacity={0.78}
                            >
                                <View style={styles.navIcon}>
                                    <DrawerMenuIcon name={item.key} color={palette.purple} />
                                </View>
                                <Text
                                    style={[styles.navLabel, isActive && styles.navLabelActive]}
                                    numberOfLines={1}
                                >
                                    {t(item.labelKey, {
                                        defaultValue: item.fallbackLabel,
                                    })}
                                </Text>
                                {isActive && <View style={styles.activeRightBar} />}
                            </TouchableOpacity>
                            {showDivider && <View style={styles.itemDivider} />}
                        </React.Fragment>
                    );
                })}
            </DrawerContentScrollView>
        ),
        [
            rest,
            styles.scrollContent,
            styles.sectionHeaderRow,
            styles.sectionTitle,
            styles.sectionLine,
            styles.navItem,
            styles.navItemActive,
            styles.navIcon,
            styles.navLabel,
            styles.navLabelActive,
            styles.activeRightBar,
            styles.itemDivider,
            t,
            activeRouteName,
            handleSelectRoute,
            palette.purple,
        ],
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['left', 'bottom']}>
            <DrawerHeaderBanner
                palette={palette}
                topInset={insets.top}
                curveHeight={curveHeight}
            />
            {renderDrawerContent()}
            <DrawerFooter palette={palette} />
        </SafeAreaView>
    );
});

const DrawerStack: React.FC = () => {
    const isDark = useColorScheme() === 'dark';
    const theme: ThemeType = isDark ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;
    const styles = useDrawerStyles(palette);

    const screenOptions = useMemo(
        () => ({
            headerShown: false,
            drawerType: 'front' as const,
            swipeEnabled: true,
            sceneStyle: styles.sceneStyle,
            drawerStyle: styles.drawerStyle,
            overlayColor: palette.blackOpacity60,
        }),
        [styles, palette.blackOpacity60],
    );

    const renderDrawerContentComponent = useCallback(
        (props: DrawerContentComponentProps) => (
            <CustomDrawerContent {...props} theme={theme} />
        ),
        [theme],
    );

    return (
        <Drawer.Navigator
            key={theme}
            initialRouteName="Home"
            drawerContent={renderDrawerContentComponent}
            screenOptions={screenOptions}
        >
            <Drawer.Screen
                name="Home"
                component={BottomStack}
                options={{ headerShown: false }}
            />
            <Drawer.Screen name="YourProgress" component={YourProgress} />
            <Drawer.Screen name="DivyaBhaktiYatra" component={DivyaBhaktiYatra} />
            <Drawer.Screen name="Settings" component={Settings} />
            <Drawer.Screen name="AboutUs" component={AboutUs} />
        </Drawer.Navigator>
    );
};

export default DrawerStack;