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

import { Home, Settings } from '@/screens';
import { CustomDrawerContentProps, DrawerParamList, NavConfig } from '@/navigation/types';
import { Colors, ThemeType } from '@/styles/colors';
import { ICONS } from '@/assets/icons';
import useDrawerStyles from './styles';

const Drawer = createDrawerNavigator<DrawerParamList>();

const SAFE_AREA_EDGES = ['top', 'left', 'bottom'] as const;
export const NAV_ITEMS: ReadonlyArray<NavConfig> = [
    {
        routeName: 'Home',
        label: 'होम',
        labelKey: 'drawer.home',
        fallbackLabel: 'होम',
        icon: 'home',
    },
    {
        routeName: 'Settings',
        label: 'सेटिंग्स',
        labelKey: 'drawer.settings',
        fallbackLabel: 'सेटिंग्स',
        icon: 'settings',
    },
];
const CustomDrawerContent: React.FC<CustomDrawerContentProps> = React.memo(props => {
    const { navigation, state, theme } = props;

    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const styles = useDrawerStyles(palette);

    const activeRouteName = useMemo(
        () => state.routes[state.index]?.name,
        [state.routes, state.index],
    );

    const handlePress = useCallback(
        (routeName: keyof DrawerParamList) => {
            navigation.navigate(routeName);
            navigation.closeDrawer();
        },
        [navigation],
    );

    const renderedNavItems = useMemo(
        () =>
            NAV_ITEMS.map((item, index) => {
                const isActive = activeRouteName === item.routeName;
                const showDivider = index < NAV_ITEMS.length - 1 && !isActive;

                return (
                    <React.Fragment key={item.routeName}>
                        <TouchableOpacity
                            style={[
                                styles.navItem,
                                isActive && styles.navItemActive,
                            ]}
                            onPress={() => handlePress(item.routeName)}
                            activeOpacity={0.78}
                        >
                            <Text
                                style={[
                                    styles.navIcon,
                                    isActive && styles.navIconActive,
                                ]}
                            >
                                {item.icon}
                            </Text>

                            <Text
                                style={[
                                    styles.navLabel,
                                    isActive && styles.navLabelActive,
                                ]}
                                numberOfLines={1}
                            >
                                {item.label}
                            </Text>

                            {isActive && <View style={styles.activeRightBar} />}
                        </TouchableOpacity>

                        {showDivider && <View style={styles.itemDivider} />}
                    </React.Fragment>
                );
            }),
        [activeRouteName, styles, handlePress],
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={SAFE_AREA_EDGES}>
            {/* Top Purple Header */}
            <View style={styles.headerWrapper}>
                <View style={styles.headerBox}>
                    <View style={styles.logoRing}>
                        <Image
                            source={ICONS.onboarding}
                            style={styles.logoImage}
                            resizeMode="contain"
                        />
                    </View>

                    <View style={styles.headerDivider} />

                    <View style={styles.headerTextCol}>
                        <Text style={styles.headerTitle} numberOfLines={1}>
                            राधा नाम जप
                        </Text>
                        <Text style={styles.headerSubtitle} numberOfLines={1}>
                            Radha Naam Jap Counter
                        </Text>
                        <View style={styles.mottoRow}>
                            <View style={styles.mottoLine} />
                            <Text style={styles.mottoText}>|| राधे राधे ||</Text>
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
                    <Text style={styles.sectionTitle}>मेनू</Text>
                    <View style={styles.sectionLine} />
                </View>

                {renderedNavItems}
            </DrawerContentScrollView>

            {/* Clean Footer */}
            <View style={styles.footerBox}>
                <View style={styles.footerTopRule} />
                <Text style={styles.footerBlessing}>राधे राधे 🙏</Text>
                <Text style={styles.footerVersion}>Version 1.0.0</Text>
            </View>
        </SafeAreaView>
    );
});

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
            drawerType: 'front' as const,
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
            <Drawer.Screen name="Settings" component={Settings} />
        </Drawer.Navigator>
    );
};

export default DrawerStack;