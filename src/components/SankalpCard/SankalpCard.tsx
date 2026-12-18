import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { View, Text, TouchableOpacity, I18nManager } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { SankalpCardProps } from '@/navigation/types';
import { AppColors, Colors, commonColors, ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import useSankalpCardStyles from '@/components/SankalpCard/styles';
import {
    DEFAULT_MALA_PROGRESS,
    loadMalaProgress,
    MalaProgressData,
    subscribeMalaProgress,
} from '@/utils/malaStorage';

const DEFAULT_TARGET_COUNT = 108;
const CARD_ACTIVE_OPACITY = 0.82;
const RING_BASE_SIZE = 78;
const STROKE_BASE_WIDTH = 5;
const SAFE_PADDING = 2;

const SankalpCard: React.FC<SankalpCardProps> = ({
    label,
    targetText,
    mantraTitle,
    currentCount = 0,
    targetCount = DEFAULT_TARGET_COUNT,
    theme = 'light',
    onPress,
}) => {
    const { t, i18n } = useTranslation();

    const [currentLang, setCurrentLang] = useState<string>(
        () => i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        const syncLang = (lng?: string) => {
            const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
            setCurrentLang(prev => (prev === next ? prev : next));
        };

        syncLang();
        i18n.on('languageChanged', syncLang);

        return () => {
            i18n.off('languageChanged', syncLang);
        };
    }, [i18n]);

    const language = currentLang;
    const baseLang = language.split(/[-_]/)[0].toLowerCase();
    const isRTL = I18nManager.isRTL;

    const palette = (Colors[theme] ?? Colors.light) as AppColors;
    const styles = useSankalpCardStyles(isRTL, theme, language);

    const [malaProgress, setMalaProgress] = useState<MalaProgressData>(() => ({
        ...DEFAULT_MALA_PROGRESS,
        count: currentCount,
        targetCount: targetCount > 0 ? targetCount : DEFAULT_TARGET_COUNT,
    }));
    const [hasPersistedData, setHasPersistedData] = useState<boolean>(false);

    const isMountedRef = useRef<boolean>(true);
    const syncSeqRef = useRef<number>(0);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const syncProgress = useCallback(async () => {
        const seq = ++syncSeqRef.current;
        const stored = await loadMalaProgress();
        if (!isMountedRef.current || seq !== syncSeqRef.current) {
            return;
        }

        if (stored.updatedAt > 0) {
            setHasPersistedData(true);
            setMalaProgress(stored);
        } else {
            setMalaProgress(prev => ({
                ...prev,
                count: currentCount,
                targetCount: targetCount > 0 ? targetCount : DEFAULT_TARGET_COUNT,
            }));
        }
    }, [currentCount, targetCount]);

    useEffect(() => {
        syncProgress();
        const unsubscribe = subscribeMalaProgress(next => {
            if (!isMountedRef.current) {
                return;
            }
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

    const safeTarget =
        activeTarget > 0 ? activeTarget : DEFAULT_TARGET_COUNT;
    const safeCount = Math.max(0, activeCount);

    const resolvedLabel = useMemo(
        () =>
            label ||
            String(
                t('home.todaySankalp', {
                    lng: language,
                    defaultValue:
                        baseLang === 'en' ? "Today's Sankalp" : 'आज का संकल्प',
                }),
            ),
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
        return String(
            t('home.sankalpTarget', {
                lng: language,
                count: safeTarget,
                defaultValue: `${safeTarget} ${unit}`,
            }),
        );
    }, [targetText, t, language, baseLang, safeTarget]);

    const resolvedMantraTitle = useMemo(
        () =>
            mantraTitle ||
            String(
                t('home.radhaNaamJap', {
                    lng: language,
                    defaultValue:
                        baseLang === 'en' ? 'Radha Naam Jap' : 'राधा नाम जप',
                }),
            ),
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

    const ringMetrics = useMemo(() => {
        const ringSize = Math.round(moderateScale(RING_BASE_SIZE));
        const strokeWidth = Math.round(moderateScale(STROKE_BASE_WIDTH));
        const radius = (ringSize - strokeWidth - SAFE_PADDING * 2) / 2;
        const center = ringSize / 2;
        const circumference = 2 * Math.PI * radius;

        const progressRatio =
            safeTarget > 0
                ? Math.max(0, Math.min(safeCount / safeTarget, 1))
                : 0;

        return {
            ringSize,
            strokeWidth,
            radius,
            center,
            viewBox: `0 0 ${ringSize} ${ringSize}`,
            dasharray: `${circumference} ${circumference}`,
            dashoffset: circumference * (1 - progressRatio),
            rotateTransform: `rotate(-90 ${center} ${center})`,
        };
    }, [safeCount, safeTarget]);

    const paletteExt = palette as Record<string, string | undefined>;
    const trackStroke = palette.gray300 ?? palette.secondary;
    const gradientStart = palette.buttonPrimary ?? palette.primary;
    const gradientMid = palette.secondary;
    const gradientEnd =
        paletteExt.goldWaveEnd ??
        paletteExt.headerGoldTrim ??
        palette.warning ??
        commonColors.goldWaveEnd;

    const countText = `${safeCount}/${safeTarget}`;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={onPress ? CARD_ACTIVE_OPACITY : 1}
            onPress={onPress}
            disabled={!onPress}
            accessibilityRole={onPress ? 'button' : undefined}
        >
            <View style={styles.leftContent}>
                {!!resolvedLabel && (
                    <Text
                        style={styles.label}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {resolvedLabel}
                    </Text>
                )}

                {!!resolvedTargetText && (
                    <Text
                        style={styles.targetCountText}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {resolvedTargetText}
                    </Text>
                )}

                {!!resolvedMantraTitle && (
                    <Text
                        style={styles.mantraName}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {resolvedMantraTitle}
                    </Text>
                )}

                <Text
                    style={styles.label}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {malaSummaryText}
                </Text>
            </View>

            <View style={styles.progressWrapper}>
                <Svg
                    width={ringMetrics.ringSize}
                    height={ringMetrics.ringSize}
                    viewBox={ringMetrics.viewBox}
                    style={styles.svgOverflow}
                    accessible={false}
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
                                stopColor={gradientStart}
                                stopOpacity="1"
                            />
                            <Stop
                                offset="55%"
                                stopColor={gradientMid}
                                stopOpacity="1"
                            />
                            <Stop
                                offset="100%"
                                stopColor={gradientEnd}
                                stopOpacity="1"
                            />
                        </LinearGradient>
                    </Defs>

                    <Circle
                        stroke={trackStroke}
                        fill="none"
                        cx={ringMetrics.center}
                        cy={ringMetrics.center}
                        r={ringMetrics.radius}
                        strokeWidth={ringMetrics.strokeWidth}
                        opacity={0.45}
                    />
                    <Circle
                        stroke="url(#sankalpProgressGradient)"
                        fill="none"
                        cx={ringMetrics.center}
                        cy={ringMetrics.center}
                        r={ringMetrics.radius}
                        strokeWidth={ringMetrics.strokeWidth}
                        strokeDasharray={ringMetrics.dasharray}
                        strokeDashoffset={ringMetrics.dashoffset}
                        strokeLinecap="round"
                        transform={ringMetrics.rotateTransform}
                    />
                </Svg>

                <View style={styles.innerOmCircle}>
                    <Text
                        style={styles.omSymbol}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {countText}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

SankalpCard.displayName = 'SankalpCard';

export default memo(SankalpCard);