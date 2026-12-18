import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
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
const SAFE_AREA_EDGES = ['left', 'bottom'] as const;
const CURVE_HEIGHT = verticalScale(22);
const SUPPORTED_LANGS = new Set(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

type DrawerStyles = ReturnType<typeof useDrawerStyles>;

interface DrawerNavRowProps {
    item: (typeof DRAWER_MENU_OPTIONS)[number];
    isActive: boolean;
    showDivider: boolean;
    iconColor: string;
    label: string;
    styles: DrawerStyles;
    onSelect: (routeName: keyof DrawerParamList | string) => void;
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
                    activeOpacity={0.78}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                >
                    <View style={styles.navIcon}>
                        <DrawerMenuIcon name={item.key} color={iconColor} />
                    </View>
                    <Text
                        style={[styles.navLabel, isActive && styles.navLabelActive]}
                        numberOfLines={1}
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

const CustomDrawerContent: React.FC<
    DrawerContentComponentProps & { theme: ThemeType }
> = memo(({ navigation, state, theme, ...rest }) => {
    const { t, i18n } = useTranslation();
    const insets = useSafeAreaInsets();

    const [activeLang, setActiveLang] = useState<string>(() =>
        normalizeLang(i18n.resolvedLanguage || i18n.language),
    );

    useEffect(() => {
        const onLangChange = (lng?: string) => {
            const next = normalizeLang(lng || i18n.resolvedLanguage || i18n.language);
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', onLangChange);
        return () => {
            i18n.off('languageChanged', onLangChange);
        };
    }, [i18n]);

    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const styles = useDrawerStyles(palette, insets.top, CURVE_HEIGHT);
    const activeRouteName = state.routes[state.index]?.name;

    const routeNameSet = useMemo(
        () => new Set<string>(state.routeNames as string[]),
        [state.routeNames],
    );

    const handleSelectRoute = useCallback(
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

    const menuTitle = useMemo(
        () => String(t('drawer.menu', { lng: activeLang, defaultValue: 'मेनू' })),
        [t, activeLang],
    );

    const activeIconColor = palette.purple;
    const defaultIconColor = palette.text;

    return (
        <SafeAreaView style={styles.safeArea} edges={SAFE_AREA_EDGES}>
            <DrawerHeaderBanner
                palette={palette}
                topInset={insets.top}
                curveHeight={CURVE_HEIGHT}
            />

            <DrawerContentScrollView
                {...rest}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.sectionHeaderRow}>
                    <Text style={styles.sectionTitle}>{menuTitle}</Text>
                    <View style={styles.sectionLine} />
                </View>

                {DRAWER_MENU_OPTIONS.map((item, idx) => {
                    const isActive = activeRouteName === item.routeName;
                    const showDivider =
                        idx < DRAWER_MENU_OPTIONS.length - 1 && !isActive;

                    return (
                        <DrawerNavRow
                            key={item.key}
                            item={item}
                            isActive={isActive}
                            showDivider={showDivider}
                            iconColor={isActive ? activeIconColor : defaultIconColor}
                            label={String(
                                t(item.labelKey, {
                                    lng: activeLang,
                                    defaultValue: item.fallbackLabel,
                                }),
                            )}
                            styles={styles}
                            onSelect={handleSelectRoute}
                        />
                    );
                })}
            </DrawerContentScrollView>

            <DrawerFooter palette={palette} />
        </SafeAreaView>
    );
});

CustomDrawerContent.displayName = 'CustomDrawerContent';

const DrawerStack: React.FC = () => {
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';

    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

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
        [styles.sceneStyle, styles.drawerStyle, palette.blackOpacity60],
    );

    const renderDrawerContentComponent = useCallback(
        (props: DrawerContentComponentProps) => (
            <CustomDrawerContent {...props} theme={theme} />
        ),
        [theme],
    );

    return (
        <Drawer.Navigator
            initialRouteName="Home"
            drawerContent={renderDrawerContentComponent}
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

export default memo(DrawerStack);