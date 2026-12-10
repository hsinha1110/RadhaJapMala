import React, { memo, useMemo } from 'react';
import { View, Text, TouchableOpacity, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle } from 'react-native-svg';
import { SankalpCardProps } from '@/navigation/types';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import useSankalpCardStyles from '@/components/SankalpCard/styles';

const SankalpCard: React.FC<SankalpCardProps> = ({
    label,
    targetText,
    mantraTitle,
    currentCount = 0,
    targetCount = 108,
    theme = 'light',
    onPress,
}) => {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language || 'hi';
    const baseLang = language.split('-')[0];
    const isRTL = I18nManager.isRTL;

    const activeTheme: ThemeType = theme;
    const palette = (Colors[activeTheme] ?? Colors.light) as AppColors;
    const styles = useSankalpCardStyles(isRTL, activeTheme, language);

    const safeTarget = targetCount > 0 ? targetCount : 108;

    const resolvedLabel =
        label ||
        t('home.todaySankalp', {
            defaultValue: baseLang === 'en' ? "Today's Sankalp" : 'आज का संकल्प',
        });

    const resolvedTargetText =
        targetText ||
        t('home.sankalpTarget', {
            defaultValue:
                baseLang === 'en' ? '{{count}} Times' : '{{count}} बार',
            count: safeTarget,
        });

    const resolvedMantraTitle =
        mantraTitle ||
        t('home.radhaNaamJap', {
            defaultValue: baseLang === 'en' ? 'Radha Naam Jap' : 'राधा नाम जप',
        });

    const ringSize = moderateScale(76);
    const strokeWidth = moderateScale(5);
    const radius = (ringSize - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    const progressRatio = useMemo(() => {
        if (!safeTarget || safeTarget <= 0) {
            return 0;
        }
        return Math.max(0, Math.min(currentCount / safeTarget, 1));
    }, [currentCount, safeTarget]);

    const strokeDashoffset = circumference * (1 - progressRatio);
    const countText = `${currentCount}/${safeTarget}`;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={onPress ? 0.82 : 1}
            onPress={onPress}
            disabled={!onPress}
        >
            <View style={styles.leftContent}>
                {!!resolvedLabel && (
                    <Text style={styles.label} numberOfLines={1}>
                        {resolvedLabel}
                    </Text>
                )}

                {!!resolvedTargetText && (
                    <Text style={styles.targetCountText} numberOfLines={1}>
                        {resolvedTargetText}
                    </Text>
                )}

                {!!resolvedMantraTitle && (
                    <Text style={styles.mantraName} numberOfLines={1}>
                        {resolvedMantraTitle}
                    </Text>
                )}
            </View>

            <View style={styles.progressWrapper}>
                <Svg width={ringSize} height={ringSize}>
                    <Circle
                        stroke={palette.gray300 ?? palette.secondary}
                        fill="none"
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                        opacity={0.45}
                    />
                    <Circle
                        stroke={palette.secondary}
                        fill="none"
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={radius}
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
                    />
                </Svg>

                <View style={styles.innerOmCircle}>
                    <Text style={styles.omSymbol} numberOfLines={1}>
                        {countText}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default memo(SankalpCard);