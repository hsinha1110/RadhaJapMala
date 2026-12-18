import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StatusBar,
    useWindowDimensions,
    useColorScheme,
} from 'react-native';
import { Bars3Icon, ChevronLeftIcon } from 'react-native-heroicons/outline';
import {
    Cog6ToothIcon as Cog6ToothSolidIcon,
    FireIcon as FireSolidIcon,
} from 'react-native-heroicons/solid';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExtendedAppHeaderProps } from '@/navigation/types';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import CurvedHeaderArt from '@/components/CustomHeaderArt/CustomHeaderArt';
import { verticalScale, moderateScale } from '@/styles/scaling';
import {
    loadMalaProgress,
    MalaProgressData,
    subscribeMalaProgress,
} from '@/utils/malaStorage';
import useAppHeaderStyles from './styles';
import { ICONS } from '@/assets/icons';

const ONBOARDING_IMAGE = ICONS.onboarding;
const SUPPORTED_LANGS = new Set(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

const ICON_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };
const STREAK_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type StreakProgress = MalaProgressData & {
    streakDays?: number;
};

export type AppHeaderComponentProps = ExtendedAppHeaderProps & {
    theme?: ThemeType;
    language?: string;
    streakCount?: number;
    showStreakBadge?: boolean;
    onStreakPress?: () => void;
};

const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const extractStreakFromProgress = (data?: StreakProgress | null): number => {
    if (!data) {
        return 0;
    }
    if (typeof data.streakDays === 'number' && data.streakDays >= 0) {
        return data.streakDays;
    }
    return data.totalMalas > 0 || data.count > 0 ? 1 : 0;
};

const AppHeader: React.FC<AppHeaderComponentProps> = ({
    variant = 'home',
    title = 'राधा राधा',
    subtitle = 'Radha Naam Jap Counter',
    onMenuPress,
    onBackPress,
    onSettingsPress,
    showMenuIcon = true,
    showBadge,
    showSettingsIcon,
    streakCount,
    showStreakBadge,
    onStreakPress,
    gradientKey,
    theme: controlledTheme,
    language: controlledLanguage,
}) => {
    const { i18n } = useTranslation();
    const insets = useSafeAreaInsets();
    const { width: screenWidth } = useWindowDimensions();
    const colorScheme = useColorScheme();

    const activeTheme: ThemeType =
        controlledTheme ?? (colorScheme === 'dark' ? 'dark' : 'light');
    const palette = useMemo(
        () => (Colors[activeTheme] ?? Colors.light) as AppColors,
        [activeTheme],
    );

    const [activeLang, setActiveLang] = useState<string>(() =>
        normalizeLang(
            controlledLanguage || i18n.resolvedLanguage || i18n.language,
        ),
    );

    useEffect(() => {
        if (controlledLanguage) {
            const next = normalizeLang(controlledLanguage);
            setActiveLang(prev => (prev === next ? prev : next));
        }
    }, [controlledLanguage]);

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            if (controlledLanguage) {
                return;
            }
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n, controlledLanguage]);

    const [liveStreak, setLiveStreak] = useState<number>(0);
    const isMountedRef = useRef(true);
    const syncSeqRef = useRef(0);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const syncLiveStreak = useCallback(async () => {
        const seq = ++syncSeqRef.current;
        try {
            const stored = (await loadMalaProgress()) as StreakProgress;
            if (isMountedRef.current && seq === syncSeqRef.current) {
                setLiveStreak(extractStreakFromProgress(stored));
            }
        } catch {
            // Ignore storage read errors in header
        }
    }, []);

    useEffect(() => {
        void syncLiveStreak();
        const unsubscribe = subscribeMalaProgress(next => {
            syncSeqRef.current += 1;
            if (isMountedRef.current) {
                setLiveStreak(extractStreakFromProgress(next as StreakProgress));
            }
        });
        return () => {
            unsubscribe?.();
        };
    }, [syncLiveStreak]);

    useFocusEffect(
        useCallback(() => {
            void syncLiveStreak();
        }, [syncLiveStreak]),
    );

    const resolvedStreakCount =
        typeof streakCount === 'number'
            ? Math.max(streakCount, liveStreak)
            : liveStreak;

    const isBackVariant = variant === 'back';
    const shouldShowBadge = showBadge ?? !isBackVariant;
    const shouldShowSettings = showSettingsIcon ?? !isBackVariant;
    const shouldShowMenu = !isBackVariant && showMenuIcon && Boolean(onMenuPress);
    const shouldShowStreak =
        !isBackVariant &&
        Boolean(onStreakPress) &&
        (showStreakBadge ?? resolvedStreakCount > 0);
    const displaySubtitle = isBackVariant ? undefined : subtitle;

    const curveHeight = verticalScale(18);
    const contentHeight = insets.top + verticalScale(64);
    const artSuffix = gradientKey ? `_${gradientKey}` : '';
    const gradientId = `appHeaderPurpleGrad${artSuffix}`;
    const goldGradientId = `appHeaderGoldWaveGrad${artSuffix}`;

    const iconColorsAndSizes = useMemo(
        () => ({
            flameColor:
                palette.warning ?? palette.secondary ?? palette.headerGoldTrim,
            goldTrim: palette.headerGoldTrim,
            streakSize: moderateScale(15),
            navIconSize: moderateScale(24),
        }),
        [palette],
    );

    const styles = useAppHeaderStyles(
        false,
        activeTheme,
        activeLang,
        insets.top,
        curveHeight,
    );

    const streakPillStyle = useMemo(
        () => [styles.streakPill, { borderColor: iconColorsAndSizes.goldTrim }],
        [styles.streakPill, iconColorsAndSizes.goldTrim],
    );

    const streakTextStyle = useMemo(
        () => [styles.streakCountText, { color: iconColorsAndSizes.goldTrim }],
        [styles.streakCountText, iconColorsAndSizes.goldTrim],
    );

    const centeredTitleStyle = useMemo(
        () => [styles.title, styles.centeredTitleText],
        [styles.title, styles.centeredTitleText],
    );

    const hasSettings = shouldShowSettings && Boolean(onSettingsPress);

    return (
        <View style={styles.outerWrapper}>
            <StatusBar barStyle="light-content" />

            <CurvedHeaderArt
                width={screenWidth}
                contentHeight={contentHeight}
                curveHeight={curveHeight}
                theme={activeTheme}
                gradientId={gradientId}
                goldGradientId={goldGradientId}
            />

            <View style={styles.container}>
                {isBackVariant ? (
                    <>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={onBackPress}
                            activeOpacity={0.7}
                            hitSlop={ICON_HIT_SLOP}
                        >
                            <ChevronLeftIcon
                                size={iconColorsAndSizes.navIconSize}
                                color={iconColorsAndSizes.goldTrim}
                            />
                        </TouchableOpacity>

                        <View style={styles.centeredTitleBlock}>
                            <Text style={centeredTitleStyle} numberOfLines={1}>
                                {title}
                            </Text>
                        </View>

                        {!shouldShowStreak && !hasSettings ? (
                            <View style={styles.actionSpacer} />
                        ) : (
                            <View style={styles.rightActionsGroup}>
                                {shouldShowStreak && onStreakPress && (
                                    <TouchableOpacity
                                        style={streakPillStyle}
                                        onPress={onStreakPress}
                                        activeOpacity={0.75}
                                        hitSlop={STREAK_HIT_SLOP}
                                    >
                                        <FireSolidIcon
                                            size={iconColorsAndSizes.streakSize}
                                            color={iconColorsAndSizes.flameColor}
                                        />
                                        <Text
                                            style={streakTextStyle}
                                            numberOfLines={1}
                                        >
                                            {resolvedStreakCount}
                                        </Text>
                                    </TouchableOpacity>
                                )}

                                {hasSettings && onSettingsPress && (
                                    <TouchableOpacity
                                        style={styles.iconButton}
                                        onPress={onSettingsPress}
                                        activeOpacity={0.7}
                                        hitSlop={ICON_HIT_SLOP}
                                    >
                                        <Cog6ToothSolidIcon
                                            size={iconColorsAndSizes.navIconSize}
                                            color={iconColorsAndSizes.goldTrim}
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                    </>
                ) : (
                    <>
                        <View style={styles.leftGroup}>
                            {shouldShowMenu && (
                                <TouchableOpacity
                                    style={styles.iconButton}
                                    onPress={onMenuPress}
                                    activeOpacity={0.7}
                                    hitSlop={ICON_HIT_SLOP}
                                >
                                    <Bars3Icon
                                        size={iconColorsAndSizes.navIconSize}
                                        color={iconColorsAndSizes.goldTrim}
                                    />
                                </TouchableOpacity>
                            )}

                            {shouldShowBadge && (
                                <View style={styles.badgeCircle}>
                                    <Image
                                        source={ONBOARDING_IMAGE}
                                        style={styles.badgeImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            )}

                            <View style={styles.titleBlock}>
                                <Text style={styles.title} numberOfLines={1}>
                                    {title}
                                </Text>
                                {!!displaySubtitle && (
                                    <Text
                                        style={styles.subtitle}
                                        numberOfLines={1}
                                    >
                                        {displaySubtitle}
                                    </Text>
                                )}
                            </View>
                        </View>

                        {!shouldShowStreak && !hasSettings ? (
                            <View style={styles.actionSpacer} />
                        ) : (
                            <View style={styles.rightActionsGroup}>
                                {shouldShowStreak && onStreakPress && (
                                    <TouchableOpacity
                                        style={streakPillStyle}
                                        onPress={onStreakPress}
                                        activeOpacity={0.75}
                                        hitSlop={STREAK_HIT_SLOP}
                                    >
                                        <FireSolidIcon
                                            size={iconColorsAndSizes.streakSize}
                                            color={iconColorsAndSizes.flameColor}
                                        />
                                        <Text
                                            style={streakTextStyle}
                                            numberOfLines={1}
                                        >
                                            {resolvedStreakCount}
                                        </Text>
                                    </TouchableOpacity>
                                )}

                                {hasSettings && onSettingsPress && (
                                    <TouchableOpacity
                                        style={styles.iconButton}
                                        onPress={onSettingsPress}
                                        activeOpacity={0.7}
                                        hitSlop={ICON_HIT_SLOP}
                                    >
                                        <Cog6ToothSolidIcon
                                            size={iconColorsAndSizes.navIconSize}
                                            color={iconColorsAndSizes.goldTrim}
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                    </>
                )}
            </View>
        </View>
    );
};

export default memo(AppHeader);