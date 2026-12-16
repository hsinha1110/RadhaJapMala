import React, { memo, useCallback, useEffect, useState } from 'react';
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
    const palette = (Colors[activeTheme] ?? Colors.light) as AppColors;

    const [liveStreak, setLiveStreak] = useState<number>(0);

    const syncLiveStreak = useCallback(async () => {
        try {
            const stored = (await loadMalaProgress()) as StreakProgress;
            setLiveStreak(extractStreakFromProgress(stored));
        } catch {
            // Ignore storage read errors in header
        }
    }, []);

    useEffect(() => {
        void syncLiveStreak();
        const unsubscribe = subscribeMalaProgress(next => {
            setLiveStreak(extractStreakFromProgress(next as StreakProgress));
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

    const selectedLanguage =
        controlledLanguage || i18n.resolvedLanguage || i18n.language || 'hi';
    const curveHeight = verticalScale(18);
    const contentHeight = insets.top + verticalScale(64);
    const artSuffix = gradientKey ? `_${gradientKey}` : '';
    const flameColor = palette.warning ?? palette.secondary ?? palette.headerGoldTrim;

    const styles = useAppHeaderStyles(
        false,
        activeTheme,
        selectedLanguage,
        insets.top,
        curveHeight,
    );

    const renderRightAction = () => {
        const hasSettings = shouldShowSettings && Boolean(onSettingsPress);

        if (!shouldShowStreak && !hasSettings) {
            return <View style={styles.actionSpacer} />;
        }

        return (
            <View style={[styles.rightActionsGroup, { flexShrink: 0 }]}>
                {shouldShowStreak && onStreakPress && (
                    <TouchableOpacity
                        style={[
                            styles.streakPill,
                            {
                                borderColor: palette.headerGoldTrim,
                            },
                        ]}
                        onPress={onStreakPress}
                        activeOpacity={0.75}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <FireSolidIcon
                            size={moderateScale(15)}
                            color={flameColor}
                        />
                        <Text
                            style={[
                                styles.streakCountText,
                                { color: palette.headerGoldTrim },
                            ]}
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
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Cog6ToothSolidIcon
                            size={moderateScale(24)}
                            color={palette.headerGoldTrim}
                        />
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    return (
        <View style={styles.outerWrapper}>
            <StatusBar barStyle="light-content" />

            <CurvedHeaderArt
                width={screenWidth}
                contentHeight={contentHeight}
                curveHeight={curveHeight}
                theme={activeTheme}
                gradientId={`appHeaderPurpleGrad${artSuffix}`}
                goldGradientId={`appHeaderGoldWaveGrad${artSuffix}`}
            />

            <View style={styles.container}>
                {isBackVariant ? (
                    <>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={onBackPress}
                            activeOpacity={0.7}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <ChevronLeftIcon
                                size={moderateScale(24)}
                                color={palette.headerGoldTrim}
                            />
                        </TouchableOpacity>

                        <View style={styles.centeredTitleBlock}>
                            <Text
                                style={[styles.title, styles.centeredTitleText]}
                                numberOfLines={1}
                            >
                                {title}
                            </Text>
                        </View>

                        {renderRightAction()}
                    </>
                ) : (
                    <>
                        <View style={styles.leftGroup}>
                            {shouldShowMenu && (
                                <TouchableOpacity
                                    style={styles.iconButton}
                                    onPress={onMenuPress}
                                    activeOpacity={0.7}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Bars3Icon
                                        size={moderateScale(24)}
                                        color={palette.headerGoldTrim}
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
                                    <Text style={styles.subtitle} numberOfLines={1}>
                                        {displaySubtitle}
                                    </Text>
                                )}
                            </View>
                        </View>

                        {renderRightAction()}
                    </>
                )}
            </View>
        </View>
    );
};

export default memo(AppHeader);