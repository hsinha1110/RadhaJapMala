import React, { useMemo, useCallback } from 'react';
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
import { DRAWER_MENU_OPTIONS, TAB_SHORTCUT_MAP } from '@/constants/data';
import { CustomDrawerContentProps, DrawerParamList } from '@/navigation/types';
import { Colors, ThemeType } from '@/styles/colors';
import { ICONS } from '@/assets/icons';
import useDrawerStyles from './styles';

const Drawer = createDrawerNavigator<DrawerParamList>();

const SAFE_AREA_EDGES = ['top', 'left', 'bottom'] as const;
const NAV_ACTIVE_OPACITY = 0.78;
const DRAWER_TYPE = 'front' as const;
const ONBOARDING_SOURCE = ICONS.onboarding;

const CustomDrawerContent: React.FC<CustomDrawerContentProps> = React.memo(
    props => {
        const { navigation, state, theme } = props;
        const { t, i18n } = useTranslation();
        const activeLanguage = i18n.resolvedLanguage || i18n.language;

        const palette = useMemo(
            () => Colors[theme] ?? Colors.light,
            [theme],
        );

        const styles = useDrawerStyles(palette);

        const activeRouteName = state.routes[state.index]?.name;

        const routeNameSet = useMemo(
            () => new Set<string>(state.routeNames as string[]),
            [state.routeNames],
        );

        const handlePress = useCallback(
            (routeName: keyof DrawerParamList | string) => {
                navigation.closeDrawer();

                const targetTab = TAB_SHORTCUT_MAP[routeName];
                if (targetTab) {
                    navigation.navigate('Home', { screen: targetTab } as never);
                    return;
                }

                if (routeNameSet.has(routeName)) {
                    navigation.navigate(routeName as never);
                    return;
                }

                const parentNav = navigation.getParent() as
                    | { navigate?: (name: string) => void }
                    | undefined;
                parentNav?.navigate?.(routeName);
            },
            [navigation, routeNameSet],
        );

        const renderedNavItems = useMemo(
            () =>
                DRAWER_MENU_OPTIONS.map((item, index) => {
                    const isActive = activeRouteName === item.routeName;
                    const showDivider =
                        index < DRAWER_MENU_OPTIONS.length - 1 && !isActive;
                    const iconColor = isActive ? palette.primary : palette.text;

                    return (
                        <React.Fragment key={item.key}>
                            <TouchableOpacity
                                style={[
                                    styles.navItem,
                                    isActive && styles.navItemActive,
                                ]}
                                onPress={() => handlePress(item.routeName)}
                                activeOpacity={NAV_ACTIVE_OPACITY}
                                accessibilityRole="button"
                                accessibilityState={{ selected: isActive }}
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
                                    {t(item.labelKey, {
                                        defaultValue: item.fallbackLabel,
                                    })}
                                </Text>

                                {isActive && <View style={styles.activeRightBar} />}
                            </TouchableOpacity>

                            {showDivider && <View style={styles.itemDivider} />}
                        </React.Fragment>
                    );
                }),
            [
                activeRouteName,
                activeLanguage,
                styles,
                handlePress,
                palette.primary,
                palette.text,
                t,
            ],
        );

        return (
            <SafeAreaView style={styles.safeArea} edges={SAFE_AREA_EDGES}>
                {/* Top Purple Header */}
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
                            <Text style={styles.headerTitle} numberOfLines={1}>
                                {t('drawer.title', {
                                    defaultValue: 'राधा नाम जप',
                                })}
                            </Text>
                            <Text style={styles.headerSubtitle} numberOfLines={1}>
                                {t('drawer.subtitle', {
                                    defaultValue: 'Radha Naam Jap Counter',
                                })}
                            </Text>
                            <View style={styles.mottoRow}>
                                <View style={styles.mottoLine} />
                                <Text style={styles.mottoText}>
                                    {t('drawer.motto', {
                                        defaultValue: '|| राधे राधे ||',
                                    })}
                                </Text>
                                <View style={styles.mottoLine} />
                            </View>
                        </View>
                    </View>
                    <View style={styles.headerGoldTrim} />
                </View>

                {/* Menu List */}
                <DrawerContentScrollView
                    {...props}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.sectionHeaderRow}>
                        <Text style={styles.sectionTitle}>
                            {t('drawer.menu', { defaultValue: 'मेनू' })}
                        </Text>
                        <View style={styles.sectionLine} />
                    </View>

                    {renderedNavItems}
                </DrawerContentScrollView>

                {/* Clean Footer */}
                <View style={styles.footerBox}>
                    <View style={styles.footerTopRule} />
                    <Text style={styles.footerBlessing}>
                        {t('drawer.blessing', { defaultValue: 'राधे राधे 🙏' })}
                    </Text>
                    <Text style={styles.footerVersion}>Version 1.0.0</Text>
                </View>
            </SafeAreaView>
        );
    },
);

CustomDrawerContent.displayName = 'CustomDrawerContent';

const DrawerStack: React.FC = () => {
    const colorScheme = useColorScheme();

    const theme = useMemo<ThemeType>(
        () => (colorScheme === 'dark' ? 'dark' : 'light'),
        [colorScheme],
    );

    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const styles = useDrawerStyles(palette);

    const screenOptions = useMemo(
        () => ({
            headerShown: false,
            drawerType: DRAWER_TYPE,
            sceneStyle: styles.sceneStyle,
            drawerStyle: styles.drawerStyle,
            overlayColor: palette.blackOpacity60,
        }),
        [styles, palette.blackOpacity60],
    );

    const renderDrawerContent = useCallback(
        (props: DrawerContentComponentProps) => (
            <CustomDrawerContent {...props} theme={theme} />
        ),
        [theme],
    );

    return (
        <Drawer.Navigator
            key={theme}
            initialRouteName="Home"
            drawerContent={renderDrawerContent}
            screenOptions={screenOptions}
        >
            <Drawer.Screen name="Home" component={Home} />
            <Drawer.Screen name="YourProgress" component={YourProgress} />
            <Drawer.Screen name="DivyaBhaktiYatra" component={DivyaBhaktiYatra} />
            <Drawer.Screen name="Settings" component={Settings} />
            <Drawer.Screen name="AboutUs" component={AboutUs} />
        </Drawer.Navigator>
    );
};

DrawerStack.displayName = 'DrawerStack';

export default DrawerStack;