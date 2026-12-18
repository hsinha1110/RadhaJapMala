
import React, { memo, useCallback, useMemo } from 'react';

import {
    View,
    Text,
    Image,
    TouchableOpacity,
    useColorScheme,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    createDrawerNavigator,
    DrawerContentScrollView,
} from '@react-navigation/drawer';

import type {
    DrawerContentComponentProps,
} from '@react-navigation/drawer';

import { useTranslation } from 'react-i18next';

import {
    AboutUs,
    DivyaBhaktiYatra,
    Home,
    Settings,
    YourProgress,
} from '@/screens';

import DrawerMenuIcon from '@/components/DrawerMenuIcon/DrawerMenuIcon';

import {
    DRAWER_MENU_OPTIONS,
    TAB_SHORTCUT_MAP,
} from '@/constants/data';

import type {
    CustomDrawerContentProps,
    DrawerParamList,
} from '@/navigation/types';

import {
    Colors,
    ThemeType,
} from '@/styles/colors';

import { ICONS } from '@/assets/icons';

import useDrawerStyles from './styles';

const Drawer = createDrawerNavigator<DrawerParamList>();

const SAFE_AREA_EDGES = ['top', 'left', 'bottom'] as const;
const NAV_ACTIVE_OPACITY = 0.78;
const DRAWER_TYPE = 'front' as const;
const ONBOARDING_SOURCE = ICONS.onboarding;

const DEFAULT_TITLE = 'राधा नाम जप';
const DEFAULT_SUBTITLE = 'Radha Naam Jap Counter';
const DEFAULT_MOTTO = '|| राधे राधे ||';
const DEFAULT_MENU = 'मेनू';
const DEFAULT_BLESSING = 'राधे राधे 🙏';
const APP_VERSION = 'Version 1.0.0';

const CustomDrawerContent: React.FC<CustomDrawerContentProps> = memo(
    ({ navigation, state, theme, ...props }) => {
        const { t } = useTranslation();

        const palette = Colors[theme] ?? Colors.light;
        const styles = useDrawerStyles(palette);

        const activeRouteName = state.routes[state.index]?.name;

        const routeNameSet = useMemo(
            () => new Set<string>(state.routeNames),
            [state.routeNames],
        );

        const handlePress = useCallback(
            (routeName: keyof DrawerParamList | string) => {
                navigation.closeDrawer();

                const targetTab = TAB_SHORTCUT_MAP[routeName];

                if (targetTab) {
                    navigation.navigate(
                        'Home',
                        { screen: targetTab } as never,
                    );
                    return;
                }

                if (routeNameSet.has(routeName)) {
                    navigation.navigate(routeName as never);
                    return;
                }

                navigation.getParent()?.navigate(routeName as never);
            },
            [navigation, routeNameSet],
        );

        const renderedNavItems = useMemo(
            () =>
                DRAWER_MENU_OPTIONS.map((item, index) => {
                    const isActive =
                        activeRouteName === item.routeName;

                    const showDivider =
                        index < DRAWER_MENU_OPTIONS.length - 1 &&
                        !isActive;

                    const label = t(item.labelKey, {
                        defaultValue: item.fallbackLabel,
                    });

                    return (
                        <DrawerMenuRow
                            key={item.key}
                            item={item}
                            isActive={isActive}
                            showDivider={showDivider}
                            iconColor={
                                isActive
                                    ? palette.primary
                                    : palette.text
                            }
                            label={String(label)}
                            styles={styles}
                            onPress={handlePress}
                        />
                    );
                }),
            [
                activeRouteName,
                t,
                palette.primary,
                palette.text,
                styles,
                handlePress,
            ],
        );

        return (
            <SafeAreaView
                style={styles.safeArea}
                edges={SAFE_AREA_EDGES}
            >
                <View style={styles.headerWrapper}>
                    <View style={styles.headerBox}>
                        <View style={styles.logoRing}>
                            <Image
                                source={ONBOARDING_SOURCE}
                                style={styles.logoImage}
                                resizeMode="contain"
                            />
                        </View>

                        <View style={styles.headerDivider} />

                        <View style={styles.headerTextCol}>
                            <Text
                                style={styles.headerTitle}
                                numberOfLines={1}
                            >
                                {t('drawer.title', {
                                    defaultValue: DEFAULT_TITLE,
                                })}
                            </Text>

                            <Text
                                style={styles.headerSubtitle}
                                numberOfLines={1}
                            >
                                {t('drawer.subtitle', {
                                    defaultValue: DEFAULT_SUBTITLE,
                                })}
                            </Text>

                            <View style={styles.mottoRow}>
                                <View style={styles.mottoLine} />

                                <Text style={styles.mottoText}>
                                    {t('drawer.motto', {
                                        defaultValue: DEFAULT_MOTTO,
                                    })}
                                </Text>

                                <View style={styles.mottoLine} />
                            </View>
                        </View>
                    </View>

                    <View style={styles.headerGoldTrim} />
                </View>

                <DrawerContentScrollView
                    {...props}
                    style={{ backgroundColor: '#FFFFFF' }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionTitle}>
                            {t('drawer.menu', {
                                defaultValue: DEFAULT_MENU,
                            })}
                        </Text>

                        <View style={styles.sectionLine} />
                    </View>

                    {renderedNavItems}
                </DrawerContentScrollView>

                <View style={styles.footerBox}>
                    <View style={styles.footerTopRule} />

                    <Text style={styles.footerBlessing}>
                        {t('drawer.blessing', {
                            defaultValue: DEFAULT_BLESSING,
                        })}
                    </Text>

                    <Text style={styles.footerVersion}>
                        {APP_VERSION}
                    </Text>
                </View>
            </SafeAreaView>
        );
    },
);

CustomDrawerContent.displayName = 'CustomDrawerContent';

type DrawerMenuRowProps = {
    item: (typeof DRAWER_MENU_OPTIONS)[number];
    isActive: boolean;
    showDivider: boolean;
    iconColor: string;
    label: string;
    styles: ReturnType<typeof useDrawerStyles>;
    onPress: (routeName: keyof DrawerParamList | string) => void;
};

const DrawerMenuRow = memo<DrawerMenuRowProps>(
    ({
        item,
        isActive,
        showDivider,
        iconColor,
        label,
        styles,
        onPress,
    }) => {
        const handlePress = useCallback(() => {
            onPress(item.routeName);
        }, [onPress, item.routeName]);

        return (
            <>
                <TouchableOpacity
                    style={[
                        styles.navItem,
                        isActive && styles.navItemActive,
                    ]}
                    onPress={handlePress}
                    activeOpacity={NAV_ACTIVE_OPACITY}
                    accessibilityRole="button"
                    accessibilityState={{
                        selected: isActive,
                    }}
                >
                    <View style={styles.navIcon}>
                        <DrawerMenuIcon
                            name={item.key}
                            color={iconColor}
                        />
                    </View>

                    <Text
                        style={[
                            styles.navLabel,
                            isActive && styles.navLabelActive,
                        ]}
                        numberOfLines={1}
                    >
                        {label}
                    </Text>

                    {isActive && (
                        <View style={styles.activeRightBar} />
                    )}
                </TouchableOpacity>

                {showDivider && (
                    <View style={styles.itemDivider} />
                )}
            </>
        );
    },
);

DrawerMenuRow.displayName = 'DrawerMenuRow';

const DrawerStack: React.FC = () => {
    const colorScheme = useColorScheme();

    const theme: ThemeType =
        colorScheme === 'dark' ? 'dark' : 'light';

    const palette = Colors[theme] ?? Colors.light;

    const styles = useDrawerStyles(palette);

    const screenOptions = useMemo(
        () => ({
            headerShown: false,
            drawerType: DRAWER_TYPE,
            sceneStyle: styles.sceneStyle,
            drawerStyle: styles.drawerStyle,
            overlayColor: palette.blackOpacity60,
        }),
        [
            styles.sceneStyle,
            styles.drawerStyle,
            palette.blackOpacity60,
        ],
    );

    const renderDrawerContent = useCallback(
        (props: DrawerContentComponentProps) => (
            <CustomDrawerContent
                {...props}
                theme={theme}
            />
        ),
        [theme],
    );

    return (
        <Drawer.Navigator
            initialRouteName="Home"
            drawerContent={renderDrawerContent}
            screenOptions={screenOptions}
        >
            <Drawer.Screen
                name="Home"
                component={Home}
            />

            <Drawer.Screen
                name="YourProgress"
                component={YourProgress}
            />

            <Drawer.Screen
                name="DivyaBhaktiYatra"
                component={DivyaBhaktiYatra}
            />

            <Drawer.Screen
                name="Settings"
                component={Settings}
            />

            <Drawer.Screen
                name="AboutUs"
                component={AboutUs}
            />
        </Drawer.Navigator>
    );
};

DrawerStack.displayName = 'DrawerStack';

export default memo(DrawerStack);
