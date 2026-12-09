import React, { useMemo } from 'react';
import {
    View,
    Text,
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
import { DrawerParamList } from './types';
import { Colors, ThemeType } from '@/styles/colors';
import useDrawerStyles from './styles';


const Drawer = createDrawerNavigator<DrawerParamList>();


const CustomDrawerContent: React.FC<DrawerContentComponentProps> = props => {
    const { navigation, state } = props;
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;
    const styles = useDrawerStyles(palette);

    const safeAreaEdges = useMemo(
        () => ['top', 'left', 'bottom'] as const,
        [],
    );

    const activeRouteName = state.routes[state.index]?.name;

    const navigateTo = (routeName: keyof DrawerParamList) => {
        navigation.navigate(routeName);
        navigation.closeDrawer();
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={safeAreaEdges}>
            <View style={styles.headerBox}>
                <Text style={styles.appTitle}>राधे राधे</Text>
                <Text style={styles.appSubtitle}>Radha Naam Jap • Digital Mala</Text>
            </View>

            <DrawerContentScrollView
                {...props}
                contentContainerStyle={styles.scrollContent}
            >
                <TouchableOpacity
                    style={[
                        styles.navItem,
                        activeRouteName === 'Home' && styles.navItemActive,
                    ]}
                    onPress={() => navigateTo('Home')}
                    activeOpacity={0.75}
                >
                    <Text
                        style={[
                            styles.navLabel,
                            activeRouteName === 'Home' && styles.navLabelActive,
                        ]}
                    >
                        Home
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.navItem,
                        activeRouteName === 'Settings' && styles.navItemActive,
                    ]}
                    onPress={() => navigateTo('Settings')}
                    activeOpacity={0.75}
                >
                    <Text
                        style={[
                            styles.navLabel,
                            activeRouteName === 'Settings' && styles.navLabelActive,
                        ]}
                    >
                        Settings
                    </Text>
                </TouchableOpacity>

                <View style={styles.divider} />
            </DrawerContentScrollView>

            <View style={styles.footerBox}>
                <Text style={styles.footerText}>v1.0.0</Text>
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
            sceneStyle: styles.sceneStyle,
            drawerStyle: styles.drawerStyle,
        }),
        [styles],
    );

    const renderDrawerContent = useMemo(
        () => (props: DrawerContentComponentProps) => (
            <CustomDrawerContent {...props} />
        ),
        [],
    );

    return (
        <Drawer.Navigator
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