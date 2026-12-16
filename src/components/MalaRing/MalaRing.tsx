import React, { memo, useMemo } from 'react';
import {
    Animated,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    RadialGradient,
    Stop,
} from 'react-native-svg';
import { MalaRingProps } from '@/navigation/types';
import FontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';
import useMalaRingStyles from '@/components/MalaRing/styles';

const DISPLAY_BEADS = 108;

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
    language,
    count,
    targetCount = 108,
    isMalaTapEnabled = true,
    hintText,
    floatingText = 'राधा',
    burst = 0,
    animatedOpacity,
    animatedTranslateY,
    animatedScale,
    onPressRing,
}) => {
    const styles = useMalaRingStyles();
    const baseLang = (language || 'hi').split('-')[0].trim().toLowerCase();

    const ringSize = Math.round(moderateScale(224));
    const center = ringSize / 2;
    const beadRadius = moderateScale(2.5);
    const sumeruRadius = moderateScale(4.2);
    const trackRadius = center - sumeruRadius - moderateScale(4);
    const innerCircleRadius = trackRadius - sumeruRadius - moderateScale(4);

    const safeTarget = targetCount > 0 ? targetCount : 108;
    const clampedCount = Math.max(0, Math.min(count, safeTarget));

    const filledVisualBeads = useMemo(() => {
        if (clampedCount <= 0) {
            return 0;
        }
        // Har 108 counts ke baad ring ka visual chakra fresh 1st bead se start ho
        return ((clampedCount - 1) % DISPLAY_BEADS) + 1;
    }, [clampedCount]);

    const burstCount = typeof burst === 'number' ? burst : burst ? 1 : 0;

    const ringContainerStyle = useMemo(
        () => [
            styles.ringContainer,
            { width: ringSize, height: ringSize },
        ],
        [styles.ringContainer, ringSize],
    );

    const countTextStyle = useMemo(
        () => [
            styles.countNumber,
            {
                color: palette.charcoalDark,
                fontFamily: FontFamily.InterBold || 'System',
            },
        ],
        [styles.countNumber, palette.charcoalDark],
    );

    const targetLabelStyle = useMemo(
        () => [
            styles.targetText,
            {
                color: palette.gray600,
                fontFamily: FontFamily.InterMedium || FontFamily.InterRegular || 'System',
            },
        ],
        [styles.targetText, palette.gray600],
    );

    const hintLabelStyle = useMemo(
        () => [
            styles.hintText,
            {
                color: palette.gray600,
                fontFamily: resolveHintFont(baseLang),
            },
        ],
        [styles.hintText, palette.gray600, baseLang],
    );

    const floatingNaamStyle = useMemo(
        () => [
            styles.floatingNaam,
            {
                color: palette.buttonPrimary,
                opacity: animatedOpacity,
                transform: [
                    ...(animatedTranslateY ? [{ translateY: animatedTranslateY }] : []),
                    ...(animatedScale ? [{ scale: animatedScale }] : []),
                ],
            },
        ],
        [
            styles.floatingNaam,
            palette.buttonPrimary,
            animatedOpacity,
            animatedTranslateY,
            animatedScale,
        ],
    );

    const beads = useMemo(() => {
        return Array.from({ length: DISPLAY_BEADS }, (_, index) => {
            const angleDeg = -90 + (index * 360) / DISPLAY_BEADS;
            const angleRad = (angleDeg * Math.PI) / 180;
            const cx = center + trackRadius * Math.cos(angleRad);
            const cy = center + trackRadius * Math.sin(angleRad);
            const isSumeru = index === 0;
            const isFilled = index > 0 && index <= filledVisualBeads;

            return {
                index,
                cx,
                cy,
                isSumeru,
                isFilled,
            };
        });
    }, [center, trackRadius, filledVisualBeads]);

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                activeOpacity={0.85}
                disabled={!isMalaTapEnabled && !onPressRing}
                onPress={onPressRing}
                style={ringContainerStyle}
            >
                <Svg
                    width={ringSize}
                    height={ringSize}
                    viewBox={`0 0 ${ringSize} ${ringSize}`}
                    style={styles.svgOverflow}
                >
                    <Defs>
                        <RadialGradient
                            id="beadFilledGrad"
                            cx="35%"
                            cy="30%"
                            r="68%"
                        >
                            <Stop offset="0%" stopColor="#FBBF24" />
                            <Stop offset="45%" stopColor="#B45309" />
                            <Stop offset="100%" stopColor="#5C2406" />
                        </RadialGradient>

                        <RadialGradient
                            id="beadDefaultGrad"
                            cx="35%"
                            cy="30%"
                            r="68%"
                        >
                            <Stop offset="0%" stopColor="#F6DFC0" />
                            <Stop offset="55%" stopColor="#C88A4B" />
                            <Stop offset="100%" stopColor="#7C4718" />
                        </RadialGradient>

                        <RadialGradient
                            id="sumeruGrad"
                            cx="35%"
                            cy="30%"
                            r="68%"
                        >
                            <Stop offset="0%" stopColor="#FEF08A" />
                            <Stop offset="50%" stopColor="#EAB308" />
                            <Stop offset="100%" stopColor="#92400E" />
                        </RadialGradient>
                    </Defs>

                    <Circle
                        cx={center}
                        cy={center}
                        r={trackRadius}
                        stroke="#B45309"
                        strokeWidth={1.2}
                        strokeOpacity={0.35}
                        fill="none"
                    />

                    <Circle
                        cx={center}
                        cy={center}
                        r={innerCircleRadius}
                        fill={palette.accent ?? '#FDF6EC'}
                        stroke={palette.secondary}
                        strokeWidth={1}
                        strokeOpacity={0.35}
                    />

                    <G>
                        {beads.map(bead => {
                            const fillUrl = bead.isSumeru
                                ? 'url(#sumeruGrad)'
                                : bead.isFilled
                                    ? 'url(#beadFilledGrad)'
                                    : 'url(#beadDefaultGrad)';

                            return (
                                <Circle
                                    key={bead.index}
                                    cx={bead.cx}
                                    cy={bead.cy}
                                    r={bead.isSumeru ? sumeruRadius : beadRadius}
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

export default memo(MalaRing);