import React, { memo } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StatusBar,
    useWindowDimensions,
    useColorScheme,
    StyleSheet,
} from 'react-native';
import { Bars3Icon, ChevronLeftIcon } from 'react-native-heroicons/outline';
import { Cog6ToothIcon as Cog6ToothSolidIcon } from 'react-native-heroicons/solid';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExtendedAppHeaderProps } from '@/navigation/types';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import CurvedHeaderArt from '@/components/CustomHeaderArt/CustomHeaderArt';
import { verticalScale, moderateScale } from '@/styles/scaling';
import useAppHeaderStyles from './styles';
import { ICONS } from '@/assets/icons';

const ONBOARDING_IMAGE = ICONS.onboarding;

export type AppHeaderComponentProps = ExtendedAppHeaderProps & {
    theme?: ThemeType;
    language?: string;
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

    const isBackVariant = variant === 'back';
    const shouldShowBadge = showBadge ?? !isBackVariant;
    const shouldShowSettings = showSettingsIcon ?? !isBackVariant;
    const shouldShowMenu = !isBackVariant && showMenuIcon && Boolean(onMenuPress);
    const displaySubtitle = isBackVariant ? undefined : subtitle;

    const selectedLanguage =
        controlledLanguage || i18n.resolvedLanguage || i18n.language || 'hi';
    const curveHeight = verticalScale(18);
    const contentHeight = insets.top + verticalScale(64);
    const artSuffix = gradientKey ? `_${gradientKey}` : '';

    const styles = useAppHeaderStyles(
        false,
        activeTheme,
        selectedLanguage,
        insets.top,
        curveHeight,
    );

    const renderRightAction = () => {
        if (shouldShowSettings && onSettingsPress) {
            return (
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
            );
        }

        return <View style={localStyles.actionSpacer} />;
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

                        <View style={localStyles.centeredTitleBlock}>
                            <Text
                                style={[styles.title, localStyles.centeredTitleText]}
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

const localStyles = StyleSheet.create({
    centeredTitleBlock: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: moderateScale(8),
    },
    centeredTitleText: {
        textAlign: 'center',
    },
    actionSpacer: {
        width: moderateScale(40),
    },
});

export default memo(AppHeader);