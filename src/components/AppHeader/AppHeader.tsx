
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
    I18nManager,
} from 'react-native';

import {
    Bars3Icon,
    ChevronLeftIcon,
} from 'react-native-heroicons/outline';

import {
    Cog6ToothIcon as Cog6ToothSolidIcon,
    FireIcon as FireSolidIcon,
} from 'react-native-heroicons/solid';

import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ExtendedAppHeaderProps } from '@/navigation/types';

import {
    AppColors,
    Colors,
    ThemeType,
} from '@/styles/colors';

import CurvedHeaderArt from '@/components/CustomHeaderArt/CustomHeaderArt';

import {
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

import {
    loadMalaProgress,
    subscribeMalaProgress,
    MalaProgressData,
} from '@/utils/malaStorage';

import useAppHeaderStyles from './styles';

import { ICONS } from '@/assets/icons';

const ONBOARDING_IMAGE = ICONS.onboarding;

const ICON_HIT_SLOP = {
    top: 10,
    bottom: 10,
    left: 10,
    right: 10,
};

const STREAK_HIT_SLOP = {
    top: 8,
    bottom: 8,
    left: 8,
    right: 8,
};

const CURVE_HEIGHT = verticalScale(18);
const HEADER_CONTENT_HEIGHT = verticalScale(64);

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
    const base = (lng || 'hi')
        .split(/[-_]/)[0]
        .toLowerCase();

    switch (base) {
        case 'hi':
        case 'en':
        case 'mr':
        case 'gu':
        case 'bn':
        case 'ta':
            return base;
        default:
            return 'hi';
    }
};

const extractStreakFromProgress = (
    data?: StreakProgress | null,
): number => {
    if (!data) {
        return 0;
    }

    if (
        typeof data.streakDays === 'number' &&
        data.streakDays >= 0
    ) {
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
    // All hooks are called unconditionally.
    const { i18n } = useTranslation();
    const insets = useSafeAreaInsets();

    const { width: screenWidth } = useWindowDimensions();
    const colorScheme = useColorScheme();

    const syncSequenceRef = useRef(0);

    const [liveStreak, setLiveStreak] = useState(0);

    // Theme
    const activeTheme: ThemeType =
        controlledTheme ??
        (colorScheme === 'dark' ? 'dark' : 'light');

    const palette: AppColors = (
        Colors[activeTheme] ?? Colors.light
    ) as AppColors;

    // Language
    const activeLang = normalizeLang(
        controlledLanguage ||
        i18n.resolvedLanguage ||
        i18n.language,
    );

    // Progress subscription and initial storage load.
    useEffect(() => {
        let isMounted = true;

        const updateStreak = (data: StreakProgress) => {
            const nextStreak = extractStreakFromProgress(data);

            setLiveStreak(previous =>
                previous === nextStreak
                    ? previous
                    : nextStreak,
            );
        };

        const unsubscribe = subscribeMalaProgress(next => {
            syncSequenceRef.current += 1;

            if (isMounted) {
                updateStreak(next as StreakProgress);
            }
        });

        const loadInitialProgress = async () => {
            const sequence = syncSequenceRef.current;

            try {
                const stored = await loadMalaProgress();

                if (
                    !isMounted ||
                    sequence !== syncSequenceRef.current
                ) {
                    return;
                }

                updateStreak(stored as StreakProgress);
            } catch (error) {
                if (__DEV__) {
                    console.warn(
                        'AppHeader progress loading error:',
                        error,
                    );
                }
            }
        };

        void loadInitialProgress();

        return () => {
            isMounted = false;
            syncSequenceRef.current += 1;
            unsubscribe?.();
        };
    }, []);

    // Streak
    const resolvedStreakCount =
        typeof streakCount === 'number'
            ? streakCount
            : liveStreak;

    // Header visibility
    const isBackVariant = variant === 'back';

    const shouldShowBadge =
        showBadge ?? !isBackVariant;

    const shouldShowSettings =
        showSettingsIcon ?? !isBackVariant;

    const shouldShowMenu =
        !isBackVariant &&
        showMenuIcon &&
        Boolean(onMenuPress);

    const shouldShowStreak =
        !isBackVariant &&
        Boolean(onStreakPress) &&
        (showStreakBadge ?? resolvedStreakCount > 0);

    const displaySubtitle = isBackVariant
        ? undefined
        : subtitle;

    const hasSettings =
        shouldShowSettings &&
        Boolean(onSettingsPress);

    // Header dimensions
    const contentHeight =
        insets.top + HEADER_CONTENT_HEIGHT;

    const artSuffix = gradientKey
        ? `_${gradientKey}`
        : '';

    const gradientId =
        `appHeaderPurpleGrad${artSuffix}`;

    const goldGradientId =
        `appHeaderGoldWaveGrad${artSuffix}`;

    // Icon configuration
    const iconColorsAndSizes = useMemo(
        () => ({
            flameColor:
                palette.warning ??
                palette.secondary ??
                palette.headerGoldTrim,

            goldTrim: palette.headerGoldTrim,

            streakSize: moderateScale(15),
            navIconSize: moderateScale(24),
        }),
        [palette],
    );

    // Styles
    const styles = useAppHeaderStyles(
        I18nManager.isRTL,
        activeTheme,
        activeLang,
        insets.top,
        CURVE_HEIGHT,
    );

    const streakPillStyle = useMemo(
        () => [
            styles.streakPill,
            {
                borderColor: iconColorsAndSizes.goldTrim,
            },
        ],
        [
            styles.streakPill,
            iconColorsAndSizes.goldTrim,
        ],
    );

    const streakTextStyle = useMemo(
        () => [
            styles.streakCountText,
            {
                color: iconColorsAndSizes.goldTrim,
            },
        ],
        [
            styles.streakCountText,
            iconColorsAndSizes.goldTrim,
        ],
    );

    const centeredTitleStyle = useMemo(
        () => [
            styles.title,
            styles.centeredTitleText,
        ],
        [
            styles.title,
            styles.centeredTitleText,
        ],
    );

    // Streak button
    const renderStreakButton = useCallback(() => {
        if (!shouldShowStreak || !onStreakPress) {
            return null;
        }

        return (
            <TouchableOpacity
                style={streakPillStyle}
                onPress={onStreakPress}
                activeOpacity={0.75}
                hitSlop={STREAK_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel={`Streak ${resolvedStreakCount}`}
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
        );
    }, [
        shouldShowStreak,
        onStreakPress,
        streakPillStyle,
        resolvedStreakCount,
        iconColorsAndSizes.streakSize,
        iconColorsAndSizes.flameColor,
        streakTextStyle,
    ]);

    // Settings button
    const renderSettingsButton = useCallback(() => {
        if (!hasSettings || !onSettingsPress) {
            return null;
        }

        return (
            <TouchableOpacity
                style={styles.iconButton}
                onPress={onSettingsPress}
                activeOpacity={0.7}
                hitSlop={ICON_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="Settings"
            >
                <Cog6ToothSolidIcon
                    size={iconColorsAndSizes.navIconSize}
                    color={iconColorsAndSizes.goldTrim}
                />
            </TouchableOpacity>
        );
    }, [
        hasSettings,
        onSettingsPress,
        styles.iconButton,
        iconColorsAndSizes.navIconSize,
        iconColorsAndSizes.goldTrim,
    ]);

    return (
        <View style={styles.outerWrapper}>
            <StatusBar barStyle="light-content" />

            <CurvedHeaderArt
                width={screenWidth}
                contentHeight={contentHeight}
                curveHeight={CURVE_HEIGHT}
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
                            accessibilityRole="button"
                            accessibilityLabel="Go back"
                        >
                            <ChevronLeftIcon
                                size={iconColorsAndSizes.navIconSize}
                                color={iconColorsAndSizes.goldTrim}
                            />
                        </TouchableOpacity>

                        <View style={styles.centeredTitleBlock}>
                            <Text
                                style={centeredTitleStyle}
                                numberOfLines={1}
                            >
                                {title}
                            </Text>
                        </View>

                        {!shouldShowStreak && !hasSettings ? (
                            <View style={styles.actionSpacer} />
                        ) : (
                            <View style={styles.rightActionsGroup}>
                                {renderStreakButton()}
                                {renderSettingsButton()}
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
                                    accessibilityRole="button"
                                    accessibilityLabel="Open menu"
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
                                <Text
                                    style={styles.title}
                                    numberOfLines={1}
                                >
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
                                {renderStreakButton()}
                                {renderSettingsButton()}
                            </View>
                        )}
                    </>
                )}
            </View>
        </View>
    );
};

AppHeader.displayName = 'AppHeader';

export default memo(AppHeader);
