import React, { useCallback, useMemo } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    useColorScheme,
} from 'react-native';
import {
    SafeAreaView,
    useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
    createDrawerNavigator,
    DrawerContentScrollView,
    DrawerContentComponentProps,
} from '@react-navigation/drawer';
import Svg, {
    Defs,
    LinearGradient,
    Stop,
    Path,
} from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { Home, Settings } from '@/screens';
import { CustomDrawerContentProps, DrawerIconKey, DrawerParamList, NavConfig } from '@/navigation/types';
import { Colors, ThemeType } from '@/styles/colors';
import { ICONS } from '@/assets/icons';
import { scale, verticalScale } from '@/styles/scaling';
import useDrawerStyles from './styles';

const Drawer = createDrawerNavigator<DrawerParamList>();



const NAV_ITEMS: ReadonlyArray<NavConfig> = [
    {
        routeName: 'Home',
        labelKey: 'drawer.home',
        fallbackLabel: 'होम',
        icon: 'home',
    },
    {
        routeName: 'Mantras',
        labelKey: 'drawer.mantras',
        fallbackLabel: 'मंत्र',
        icon: 'mantras',
    },
    {
        routeName: 'Aartis',
        labelKey: 'drawer.aartis',
        fallbackLabel: 'आरतियाँ',
        icon: 'aartis',
    },
    {
        routeName: 'Settings',
        labelKey: 'drawer.settings',
        fallbackLabel: 'सेटिंग्स',
        icon: 'settings',
    },
    {
        routeName: 'About',
        labelKey: 'drawer.about',
        fallbackLabel: 'ऐप के बारे में',
        icon: 'about',
    },
];

// Heroicons (24/solid) paths rendered via react-native-svg
const HeroSolidIcon: React.FC<{
    name: DrawerIconKey;
    color: string;
    size?: number;
}> = ({ name, color, size = scale(21) }) => {
    switch (name) {
        case 'home':
            return (
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z"
                        fill={color}
                    />
                    <Path
                        d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z"
                        fill={color}
                    />
                </Svg>
            );

        case 'mantras':
            return (
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 .826.745A10.207 10.207 0 0 1 6 18.75c1.996 0 3.826.573 5.374 1.563a.75.75 0 0 0 1.126-.65V5.25a.75.75 0 0 0-.5-.717Z"
                        fill={color}
                    />
                    <Path
                        d="M13.5 5.25v14.413a.75.75 0 0 0 1.126.65A10.175 10.175 0 0 1 20 18.75c.996 0 1.958.143 2.865.41a.75.75 0 0 0 .96-.72V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 19.075 3a9.707 9.707 0 0 0-5.25 1.533.75.75 0 0 0-.325.717Z"
                        fill={color}
                    />
                </Svg>
            );

        case 'aartis':
            return (
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        d="M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.3-.657a.75.75 0 0 0 .55-.721V6.968l-8.25 2.357v9.128a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.3-.657a.75.75 0 0 0 .55-.721V5.25a.75.75 0 0 1 .548-.721l9.75-2.786a.75.75 0 0 1 .451-.092Z"
                        fill={color}
                    />
                </Svg>
            );

        case 'settings':
            return (
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.498 7.498 0 0 0-.897.518c-.166.107-.33.1-.445.038l-.994-.535a1.875 1.875 0 0 0-2.282.422l-.815.968a1.875 1.875 0 0 0-.227 2.292l.582.966c.06.1.064.263-.014.43a7.534 7.534 0 0 0-.318 1.003c-.043.186-.162.307-.28.343l-1.08.327A1.875 1.875 0 0 0 1.5 13.53v1.266c0 .89.622 1.66 1.493 1.832l1.097.216c.12.024.248.133.306.313.112.351.25.69.413 1.015.083.165.087.326.028.426l-.565.976a1.875 1.875 0 0 0 .255 2.288l.832.953a1.875 1.875 0 0 0 2.287.397l.98-.56c.113-.065.276-.058.445.046.298.184.613.347.94.487.177.076.278.212.302.332l.203 1.099c.165.893.944 1.539 1.854 1.539h1.27c.91 0 1.689-.646 1.854-1.539l.203-1.099c.024-.12.125-.256.302-.332.327-.14.642-.303.94-.487.169-.104.332-.111.445-.046l.98.56a1.875 1.875 0 0 0 2.287-.397l.832-.953a1.875 1.875 0 0 0 .255-2.288l-.565-.976c-.059-.1-.055-.261.028-.426.163-.325.301-.664.413-1.015.058-.18.186-.289.306-.313l1.097-.216A1.875 1.875 0 0 0 22.5 14.796V13.53a1.875 1.875 0 0 0-1.397-1.812l-1.08-.327c-.118-.036-.237-.157-.28-.343a7.534 7.534 0 0 0-.318-1.003c-.078-.167-.074-.33-.014-.43l.582-.966a1.875 1.875 0 0 0-.227-2.292l-.815-.968a1.875 1.875 0 0 0-2.282-.422l-.994.535c-.115.062-.279.069-.445-.038a7.498 7.498 0 0 0-.897-.518c-.182-.088-.277-.228-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.266ZM12 15.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
                        fill={color}
                    />
                </Svg>
            );

        case 'about':
        default:
            return (
                <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                    <Path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 0 1 .67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 1 1-.671-1.34l.041-.022ZM12 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
                        fill={color}
                    />
                </Svg>
            );
    }
};

interface CurvedHeaderArtProps {
    width: number;
    contentHeight: number;
    curveHeight: number;
}

const CurvedHeaderArt: React.FC<CurvedHeaderArtProps> = ({
    width,
    contentHeight,
    curveHeight,
}) => {
    const safeWidth = Math.max(width, 200);
    const bodyBottom = contentHeight;
    const dipY = contentHeight + curveHeight;
    const totalHeight = dipY + verticalScale(14);

    const mainBodyPath = [
        `M 0 0`,
        `L ${safeWidth} 0`,
        `L ${safeWidth} ${bodyBottom * 0.78}`,
        `Q ${safeWidth * 0.55} ${dipY + verticalScale(6)} 0 ${bodyBottom * 0.94}`,
        `Z`,
    ].join(' ');

    const goldWavePath = [
        `M 0 ${bodyBottom * 0.89}`,
        `Q ${safeWidth * 0.55} ${dipY} ${safeWidth} ${bodyBottom * 0.73}`,
        `L ${safeWidth} ${bodyBottom * 0.79}`,
        `Q ${safeWidth * 0.55} ${dipY + verticalScale(10)} 0 ${bodyBottom * 0.96}`,
        `Z`,
    ].join(' ');

    return (
        <Svg
            width={safeWidth}
            height={totalHeight}
            viewBox={`0 0 ${safeWidth} ${totalHeight}`}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
            }}
        >
            <Defs>
                <LinearGradient
                    id="drawerHeaderGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="65%"
                >
                    <Stop offset="0%" stopColor="#38004C" />
                    <Stop offset="52%" stopColor="#5D045C" />
                    <Stop offset="100%" stopColor="#880962" />
                </LinearGradient>

                <LinearGradient
                    id="goldWaveGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                >
                    <Stop offset="0%" stopColor="#F6DC8A" />
                    <Stop offset="50%" stopColor="#E5B245" />
                    <Stop offset="100%" stopColor="#F4D378" />
                </LinearGradient>
            </Defs>

            <Path d={mainBodyPath} fill="url(#drawerHeaderGrad)" />
            <Path d={goldWavePath} fill="url(#goldWaveGrad)" />
        </Svg>
    );
};

const CustomDrawerContent: React.FC<CustomDrawerContentProps> = props => {
    const { navigation, state, theme } = props;
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const palette = Colors[theme] ?? Colors.light;

    const drawerWidth = scale(295);
    const curveHeight = verticalScale(22);
    const headerContentHeight = insets.top + verticalScale(106);

    const styles = useDrawerStyles(palette, insets.top, curveHeight);

    const safeAreaEdges = useMemo(
        () => ['left', 'bottom'] as const,
        [],
    );

    const activeRouteName = state.routes[state.index]?.name;

    const handleNavigate = useCallback(
        (routeName: string) => {
            const hasRoute = state.routeNames.includes(routeName);
            if (hasRoute) {
                (navigation as { navigate: (name: string) => void }).navigate(
                    routeName,
                );
            }
            navigation.closeDrawer();
        },
        [navigation, state.routeNames],
    );

    const logoSource = ICONS.onboarding ?? ICONS.onboarding;
    const iconColor = styles.navIcon.color ?? '#580259';

    return (
        <SafeAreaView style={styles.safeArea} edges={safeAreaEdges}>
            {/* Curved Gradient Header */}
            <View style={styles.headerWrapper}>
                <CurvedHeaderArt
                    width={drawerWidth}
                    contentHeight={headerContentHeight}
                    curveHeight={curveHeight}
                />

                <View style={styles.headerBox}>
                    <View style={styles.logoRing}>
                        <Image
                            source={logoSource}
                            style={styles.logoImage}
                            resizeMode="contain"
                        />
                    </View>

                    <View style={styles.headerDivider} />

                    <View style={styles.headerTextCol}>
                        <Text style={styles.headerTitle} numberOfLines={1}>
                            {t('drawer.title', { defaultValue: 'राधा नाम जप' })}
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

                {NAV_ITEMS.map((item, index) => {
                    const isActive = activeRouteName === item.routeName;
                    const showDivider = index < NAV_ITEMS.length - 1 && !isActive;
                    const labelText = t(item.labelKey, {
                        defaultValue: item.fallbackLabel,
                    });

                    return (
                        <React.Fragment key={item.routeName}>
                            <TouchableOpacity
                                style={[
                                    styles.navItem,
                                    isActive && styles.navItemActive,
                                ]}
                                onPress={() => handleNavigate(item.routeName)}
                                activeOpacity={0.78}
                            >
                                <View style={styles.navIcon}>
                                    <HeroSolidIcon
                                        name={item.icon}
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
                                    {labelText}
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
                <Text style={styles.footerBlessing}>
                    {t('drawer.blessing', { defaultValue: 'राधे राधे 🙏' })}
                </Text>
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