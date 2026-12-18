import React, { memo, useEffect, useMemo, useState } from 'react';
import {
    Animated,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, {
    Circle,
    Defs,
    G,
    RadialGradient,
    Stop,
} from 'react-native-svg';
import { MalaRingProps } from '@/navigation/types';
import { commonColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';
import useMalaRingStyles from '@/components/MalaRing/styles';

const DISPLAY_BEADS = 108;
const RING_ACTIVE_OPACITY = 0.85;
const DEFAULT_TARGET = 108;
const DEFAULT_FLOATING_TEXT = 'राधा';

const SUPPORTED_HINT_LANGS = new Set(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

type AnimatedNumericNode =
    | Animated.Value
    | Animated.AnimatedInterpolation<number>;

type FloatingTransform =
    | { translateY: AnimatedNumericNode }
    | { scale: AnimatedNumericNode };

const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi').split(/[-_]/)[0].trim().toLowerCase();
    return SUPPORTED_HINT_LANGS.has(base) ? base : 'hi';
};

const resolveHintFont = (baseLang: string): string => {
    const fallback = FontFamily.InterRegular || 'System';
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariRegular || fallback;
        case 'ta':
            return FontFamily.NotoSansTamilRegular || fallback;
        case 'gu':
            return FontFamily.NotoSansGujaratiRegular || fallback;
        case 'bn':
            return FontFamily.NotoSansBengaliRegular || fallback;
        case 'en':
        default:
            return fallback;
    }
};

const MalaRing: React.FC<MalaRingProps> = ({
    palette,
    language: controlledLanguage,
    count,
    targetCount = DEFAULT_TARGET,
    isMalaTapEnabled = true,
    hintText,
    floatingText = DEFAULT_FLOATING_TEXT,
    burst = 0,
    animatedOpacity,
    animatedTranslateY,
    animatedScale,
    onPressRing,
}) => {
    const { i18n } = useTranslation();
    const styles = useMalaRingStyles();

    const [activeLang, setActiveLang] = useState<string>(() =>
        normalizeLang(
            controlledLanguage || i18n.resolvedLanguage || i18n.language,
        ),
    );

    useEffect(() => {
        if (controlledLanguage) {
            const next = normalizeLang(controlledLanguage);
            setActiveLang(prev => (prev === next ? prev : next));
            return;
        }

        const handleLangChange = (lng?: string) => {
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [controlledLanguage, i18n]);

    const geometry = useMemo(() => {
        const ringSize = Math.round(moderateScale(224));
        const center = ringSize / 2;
        const beadRadius = moderateScale(2.5);
        const sumeruRadius = moderateScale(4.2);
        const trackRadius = center - sumeruRadius - moderateScale(4);
        const innerCircleRadius = trackRadius - sumeruRadius - moderateScale(4);

        const coords = Array.from({ length: DISPLAY_BEADS }, (_, index) => {
            const angleDeg = -90 + (index * 360) / DISPLAY_BEADS;
            const angleRad = (angleDeg * Math.PI) / 180;
            return {
                index,
                cx: center + trackRadius * Math.cos(angleRad),
                cy: center + trackRadius * Math.sin(angleRad),
                isSumeru: index === 0,
            };
        });

        return {
            ringSize,
            viewBox: `0 0 ${ringSize} ${ringSize}`,
            center,
            beadRadius,
            sumeruRadius,
            trackRadius,
            innerCircleRadius,
            coords,
        };
    }, []);

    const safeTarget = targetCount > 0 ? targetCount : DEFAULT_TARGET;
    const clampedCount = Math.max(0, Math.min(count, safeTarget));

    const filledVisualBeads = useMemo(() => {
        if (clampedCount <= 0) {
            return 0;
        }
        // Har 108 counts ke baad ring ka visual chakra fresh 1st bead se start ho
        return ((clampedCount - 1) % DISPLAY_BEADS) + 1;
    }, [clampedCount]);

    const burstCount = typeof burst === 'number' ? burst : burst ? 1 : 0;
    const isDisabled = !isMalaTapEnabled && !onPressRing;

    const gradientColors = useMemo(() => {
        const p = palette as Record<string, string>;
        const goldStart = p.goldWaveStart ?? commonColors.goldWaveStart;
        const goldMid = p.goldWaveMid ?? commonColors.goldWaveMid;
        const goldEnd = p.goldWaveEnd ?? commonColors.goldWaveEnd;

        return {
            filledStart: goldMid,
            filledMid: goldEnd,
            filledEnd: palette.primary,
            defaultStart: palette.surface ?? palette.white,
            defaultMid: p.cardBorder ?? palette.secondary,
            defaultEnd: p.headerBadgeIcon ?? palette.primary,
            sumeruStart: palette.white ?? commonColors.white,
            sumeruMid: goldStart,
            sumeruEnd: goldEnd,
            trackStroke: goldEnd,
            innerFill: palette.accent ?? palette.surface,
            innerStroke: palette.secondary,
        };
    }, [palette]);

    const ringContainerStyle = useMemo(
        () => [
            styles.ringContainer,
            { width: geometry.ringSize, height: geometry.ringSize },
        ],
        [styles.ringContainer, geometry.ringSize],
    );

    const countTextStyle = useMemo(
        () => [
            styles.countNumber,
            {
                color: palette.charcoalDark ?? palette.text,
                fontFamily: FontFamily.InterBold || 'System',
            },
        ],
        [styles.countNumber, palette.charcoalDark, palette.text],
    );

    const targetLabelStyle = useMemo(
        () => [
            styles.targetText,
            {
                color: palette.gray600 ?? palette.textSecondary,
                fontFamily:
                    FontFamily.InterMedium ||
                    FontFamily.InterRegular ||
                    'System',
            },
        ],
        [styles.targetText, palette.gray600, palette.textSecondary],
    );

    const hintLabelStyle = useMemo(
        () => [
            styles.hintText,
            {
                color: palette.gray600 ?? palette.textSecondary,
                fontFamily: resolveHintFont(activeLang),
            },
        ],
        [styles.hintText, palette.gray600, palette.textSecondary, activeLang],
    );

    const floatingNaamStyle = useMemo(() => {
        const transforms: FloatingTransform[] = [];

        if (animatedTranslateY) {
            transforms.push({
                translateY: animatedTranslateY as AnimatedNumericNode,
            });
        }
        if (animatedScale) {
            transforms.push({
                scale: animatedScale as AnimatedNumericNode,
            });
        }

        return [
            styles.floatingNaam,
            {
                color: palette.buttonPrimary ?? palette.primary,
                opacity: animatedOpacity,
                transform: transforms,
            },
        ] as React.ComponentProps<typeof Animated.Text>['style'];
    }, [
        styles.floatingNaam,
        palette.buttonPrimary,
        palette.primary,
        animatedOpacity,
        animatedTranslateY,
        animatedScale,
    ]);

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                activeOpacity={RING_ACTIVE_OPACITY}
                disabled={isDisabled}
                onPress={onPressRing}
                style={ringContainerStyle}
                accessibilityRole="button"
            >
                <Svg
                    width={geometry.ringSize}
                    height={geometry.ringSize}
                    viewBox={geometry.viewBox}
                    style={styles.svgOverflow}
                    accessible={false}
                >
                    <Defs>
                        <RadialGradient
                            id="beadFilledGrad"
                            cx="35%"
                            cy="30%"
                            r="68%"
                        >
                            <Stop offset="0%" stopColor={gradientColors.filledStart} />
                            <Stop offset="45%" stopColor={gradientColors.filledMid} />
                            <Stop offset="100%" stopColor={gradientColors.filledEnd} />
                        </RadialGradient>

                        <RadialGradient
                            id="beadDefaultGrad"
                            cx="35%"
                            cy="30%"
                            r="68%"
                        >
                            <Stop offset="0%" stopColor={gradientColors.defaultStart} />
                            <Stop offset="55%" stopColor={gradientColors.defaultMid} />
                            <Stop offset="100%" stopColor={gradientColors.defaultEnd} />
                        </RadialGradient>

                        <RadialGradient
                            id="sumeruGrad"
                            cx="35%"
                            cy="30%"
                            r="68%"
                        >
                            <Stop offset="0%" stopColor={gradientColors.sumeruStart} />
                            <Stop offset="50%" stopColor={gradientColors.sumeruMid} />
                            <Stop offset="100%" stopColor={gradientColors.sumeruEnd} />
                        </RadialGradient>
                    </Defs>

                    <Circle
                        cx={geometry.center}
                        cy={geometry.center}
                        r={geometry.trackRadius}
                        stroke={gradientColors.trackStroke}
                        strokeWidth={1.2}
                        strokeOpacity={0.35}
                        fill="none"
                    />

                    <Circle
                        cx={geometry.center}
                        cy={geometry.center}
                        r={geometry.innerCircleRadius}
                        fill={gradientColors.innerFill}
                        stroke={gradientColors.innerStroke}
                        strokeWidth={1}
                        strokeOpacity={0.35}
                    />

                    <G>
                        {geometry.coords.map(bead => {
                            const isFilled =
                                !bead.isSumeru && bead.index <= filledVisualBeads;
                            const fillUrl = bead.isSumeru
                                ? 'url(#sumeruGrad)'
                                : isFilled
                                    ? 'url(#beadFilledGrad)'
                                    : 'url(#beadDefaultGrad)';

                            return (
                                <Circle
                                    key={bead.index}
                                    cx={bead.cx}
                                    cy={bead.cy}
                                    r={
                                        bead.isSumeru
                                            ? geometry.sumeruRadius
                                            : geometry.beadRadius
                                    }
                                    fill={fillUrl}
                                />
                            );
                        })}
                    </G>
                </Svg>

                <View style={styles.centerContent} pointerEvents="none">
                    <Text style={countTextStyle} allowFontScaling={false}>
                        {count}
                    </Text>

                    <Text style={targetLabelStyle} allowFontScaling={false}>
                        / {safeTarget}
                    </Text>

                    {!!hintText && (
                        <Text
                            style={hintLabelStyle}
                            numberOfLines={1}
                            allowFontScaling={false}
                        >
                            {hintText}
                        </Text>
                    )}

                    {burstCount > 0 && animatedOpacity && animatedTranslateY && (
                        <Animated.Text
                            style={floatingNaamStyle}
                            allowFontScaling={false}
                        >
                            {floatingText}
                        </Animated.Text>
                    )}
                </View>
            </TouchableOpacity>
        </View>
    );
};

MalaRing.displayName = 'MalaRing';

export default memo(MalaRing);