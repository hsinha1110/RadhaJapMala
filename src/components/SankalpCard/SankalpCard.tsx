import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, I18nManager } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { SankalpCardProps } from '@/navigation/types';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import useSankalpCardStyles from '@/components/SankalpCard/styles';
import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    MalaProgressData,
    subscribeMalaProgress,
} from '@/utils/malaStorage';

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

    const [currentLang, setCurrentLang] = useState<string>(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        const syncLang = (lng?: string) => {
            setCurrentLang(lng || i18n.resolvedLanguage || i18n.language || 'hi');
        };

        syncLang();
        i18n.on('languageChanged', syncLang);

        return () => {
            i18n.off('languageChanged', syncLang);
        };
    }, [i18n]);

    const language = currentLang;
    const baseLang = language.split('-')[0].toLowerCase();
    const isRTL = I18nManager.isRTL;

    const activeTheme: ThemeType = theme;
    const palette = (Colors[activeTheme] ?? Colors.light) as AppColors;
    const styles = useSankalpCardStyles(isRTL, activeTheme, language);

    const [malaProgress, setMalaProgress] = useState<MalaProgressData>({
        ...DEFAULT_MALA_PROGRESS,
        count: currentCount,
        targetCount: targetCount > 0 ? targetCount : 108,
    });
    const [hasPersistedData, setHasPersistedData] = useState<boolean>(false);

    const syncProgress = useCallback(async () => {
        const stored = await loadMalaProgress();
        if (stored.updatedAt > 0) {
            setHasPersistedData(true);
            setMalaProgress(stored);
        } else {
            setMalaProgress(prev => ({
                ...prev,
                count: currentCount,
                targetCount: targetCount > 0 ? targetCount : 108,
            }));
        }
    }, [currentCount, targetCount]);

    useEffect(() => {
        syncProgress();
        const unsubscribe = subscribeMalaProgress(next => {
            setHasPersistedData(true);
            setMalaProgress(next);
        });
        return unsubscribe;
    }, [syncProgress]);

    useFocusEffect(
        useCallback(() => {
            syncProgress();
        }, [syncProgress]),
    );

    const activeCount = hasPersistedData ? malaProgress.count : currentCount;
    const activeTarget = hasPersistedData
        ? malaProgress.targetCount
        : targetCount;
    const completedMalas = malaProgress.completedRounds;
    const totalMalas = malaProgress.totalMalas;

    const safeTarget = activeTarget > 0 ? activeTarget : 108;
    const safeCount = Math.max(0, activeCount);

    const resolvedLabel = useMemo(
        () =>
            label ||
            t('home.todaySankalp', {
                lng: language,
                defaultValue: baseLang === 'en' ? "Today's Sankalp" : 'आज का संकल्प',
            }),
        [label, t, language, baseLang],
    );

    const resolvedTargetText = useMemo(() => {
        if (targetText) {
            return targetText;
        }
        const defaultUnit =
            baseLang === 'en'
                ? 'Times'
                : baseLang === 'gu'
                    ? 'વાર'
                    : 'बार';
        const unit = t('home.timesUnit', {
            lng: language,
            defaultValue: defaultUnit,
        });
        return t('home.sankalpTarget', {
            lng: language,
            count: safeTarget,
            defaultValue: `${safeTarget} ${unit}`,
        });
    }, [targetText, t, language, baseLang, safeTarget]);

    const resolvedMantraTitle = useMemo(
        () =>
            mantraTitle ||
            t('home.radhaNaamJap', {
                lng: language,
                defaultValue: baseLang === 'en' ? 'Radha Naam Jap' : 'राधा नाम जप',
            }),
        [mantraTitle, t, language, baseLang],
    );

    const malaSummaryText = useMemo(() => {
        const roundsLabel = t('japCounter.rounds', {
            lng: language,
            defaultValue:
                baseLang === 'en' ? 'Malas' : baseLang === 'gu' ? 'માળા' : 'माला',
        });
        const totalMalasLabel = t('japCounter.totalMalas', {
            lng: language,
            defaultValue:
                baseLang === 'en'
                    ? 'Total Malas'
                    : baseLang === 'gu'
                        ? 'કુલ માળા'
                        : 'कुल माला',
        });
        return `${roundsLabel}: ${completedMalas} · ${totalMalasLabel}: ${totalMalas}`;
    }, [t, language, baseLang, completedMalas, totalMalas]);

    const ringSize = Math.round(moderateScale(78));
    const strokeWidth = Math.round(moderateScale(5));
    const safePadding = 2;
    const radius = (ringSize - strokeWidth - safePadding * 2) / 2;
    const center = ringSize / 2;
    const circumference = 2 * Math.PI * radius;

    const progressRatio = useMemo(() => {
        if (!safeTarget || safeTarget <= 0) {
            return 0;
        }
        return Math.max(0, Math.min(safeCount / safeTarget, 1));
    }, [safeCount, safeTarget]);

    const strokeDashoffset = circumference * (1 - progressRatio);
    const countText = `${safeCount}/${safeTarget}`;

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

                <Text style={styles.label} numberOfLines={1}>
                    {malaSummaryText}
                </Text>
            </View>

            <View style={styles.progressWrapper}>
                <Svg
                    width={ringSize}
                    height={ringSize}
                    viewBox={`0 0 ${ringSize} ${ringSize}`}
                    style={{ overflow: 'visible' }}
                >
                    <Defs>
                        <LinearGradient
                            id="sankalpProgressGradient"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                        >
                            <Stop
                                offset="0%"
                                stopColor={palette.buttonPrimary}
                                stopOpacity="1"
                            />
                            <Stop
                                offset="55%"
                                stopColor={palette.secondary}
                                stopOpacity="1"
                            />
                            <Stop
                                offset="100%"
                                stopColor="#F59E0B"
                                stopOpacity="1"
                            />
                        </LinearGradient>
                    </Defs>

                    <Circle
                        stroke={palette.gray300 ?? palette.secondary}
                        fill="none"
                        cx={center}
                        cy={center}
                        r={radius}
                        strokeWidth={strokeWidth}
                        opacity={0.45}
                    />
                    <Circle
                        stroke="url(#sankalpProgressGradient)"
                        fill="none"
                        cx={center}
                        cy={center}
                        r={radius}
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${center} ${center})`}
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