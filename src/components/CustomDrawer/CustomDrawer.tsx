import React, { useMemo } from 'react';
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
import { DrawerParamList } from '@/navigation/types';
import { Colors, ThemeType } from '@/styles/colors';
import { ICONS } from '@/assets/icons';
import useDrawerStyles from './styles';

const Drawer = createDrawerNavigator<DrawerParamList>();

interface CustomDrawerContentProps extends DrawerContentComponentProps {
    theme: ThemeType;
}

interface NavConfig {
    routeName: keyof DrawerParamList;
    label: string;
    icon: string;
}

// Apne DrawerParamList ke routes ke hisaab se items rakhein
const NAV_ITEMS: ReadonlyArray<NavConfig> = [
    { routeName: 'Home', label: 'होम', icon: '⌂' },
    { routeName: 'Settings', label: 'सेटिंग्स', icon: '⚙' },
];

const CustomDrawerContent: React.FC<CustomDrawerContentProps> = props => {
    const { navigation, state, theme } = props;
    const palette = Colors[theme] ?? Colors.light;
    const styles = useDrawerStyles(palette);

    const safeAreaEdges = useMemo(
        () => ['top', 'left', 'bottom'] as const,
        [],
    );

    const activeRouteName = state.routes[state.index]?.name;

    const handlePress = (routeName: keyof DrawerParamList) => {
        navigation.navigate(routeName);
        navigation.closeDrawer();
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={safeAreaEdges}>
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

                {NAV_ITEMS.map((item, index) => {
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
                })}
            </DrawerContentScrollView>

            {/* Clean Footer */}
            <View style={styles.footerBox}>
                <View style={styles.footerTopRule} />
                <Text style={styles.footerBlessing}>राधे राधे 🙏</Text>
                <Text style={styles.footerVersion}>Version 1.0.0</Text>
            </View>
        </SafeAreaView>
    );
};

const DrawerStack: React.FC = () => {
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;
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

    const renderDrawerContent = useMemo(
        () => (props: DrawerContentComponentProps) => (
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