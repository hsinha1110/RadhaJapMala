
import { memo, useMemo } from 'react';
import {
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import Svg, {
    Circle,
    Defs,
    G,
    Line,
    RadialGradient,
    Stop,
} from 'react-native-svg';

import { moderateScale } from '@/styles/scaling';
import { MALA_BEADS_COUNT } from '@/constants/data';

import type {
    BeadCoord,
    RudrakshaRingProps,
} from '@/components/RudrakshaRing/RudrakshaRingProps';

const RING_BASE_SIZE = 246;
const RING_ACTIVE_OPACITY = 0.92;
const CREASE_RATIO = 0.45;

const GRADIENT_CX = '35%';
const GRADIENT_CY = '30%';
const GRADIENT_R = '68%';

const BEAD_COUNT =
    MALA_BEADS_COUNT > 0 ? MALA_BEADS_COUNT : 108;

const createRingGeometry = (): {
    ringSize: number;
    viewBox: string;
    center: number;
    trackRadius: number;
    innerRadius: number;
    coords: BeadCoord[];
} => {
    const ringSize = Math.round(moderateScale(RING_BASE_SIZE));
    const center = ringSize / 2;

    const beadRadius = moderateScale(3);
    const sumeruRadius = moderateScale(5);

    const trackRadius =
        center - sumeruRadius - moderateScale(5);

    const innerRadius =
        trackRadius - sumeruRadius - moderateScale(6);

    const coords: BeadCoord[] = Array.from(
        { length: BEAD_COUNT },
        (_, index) => {
            const angleDeg =
                -90 + (index * 360) / BEAD_COUNT;

            const angleRad = (angleDeg * Math.PI) / 180;

            const cx = center + trackRadius * Math.cos(angleRad);
            const cy = center + trackRadius * Math.sin(angleRad);

            const isSumeru = index === 0;
            const radius = isSumeru
                ? sumeruRadius
                : beadRadius;

            const delta = radius * CREASE_RATIO;

            return {
                index,
                cx,
                cy,
                r: radius,
                isSumeru,
                lineX1: cx - delta,
                lineY1: cy - delta,
                lineX2: cx + delta,
                lineY2: cy + delta,
            };
        },
    );

    return {
        ringSize,
        viewBox: `0 0 ${ringSize} ${ringSize}`,
        center,
        trackRadius,
        innerRadius,
        coords,
    };
};

const RING_GEOMETRY = createRingGeometry();

const RudrakshaRing = ({
    count,
    tapHint,
    belowLabel,
    palette,
    styles,
    onTap,
}: RudrakshaRingProps) => {
    const filledBeads = count <= 0
        ? 0
        : ((Math.min(count, BEAD_COUNT) - 1) % BEAD_COUNT) + 1;

    const ringButtonStyle = useMemo(
        () => [
            styles.ringButton,
            {
                width: RING_GEOMETRY.ringSize,
                height: RING_GEOMETRY.ringSize,
            },
        ],
        [styles.ringButton],
    );

    const paletteExt = palette as Record<string, string | undefined>;

    const rawStart = palette.gray300 ?? palette.surface;
    const rawMid = palette.gray400 ?? paletteExt.cardBorder ?? palette.secondary;
    const rawEnd = palette.gray500 ?? palette.textSecondary;

    const activeStart = palette.accent ?? palette.surface;
    const activeMid = palette.secondary ?? palette.primary;
    const activeEnd = paletteExt.headerBadgeIcon ?? palette.primary;
    const sumeruStart = paletteExt.headerGoldTrim ?? palette.white;
    const sumeruMid = palette.warning ?? palette.secondary;
    const sumeruEnd = palette.primary;
    const innerFill = paletteExt.creamBg ?? palette.surface;
    const creaseStroke =
        palette.gray600 ?? palette.textSecondary;

    return (
        <View style={styles.ringSection}>
            <TouchableOpacity
                activeOpacity={RING_ACTIVE_OPACITY}
                onPress={onTap}
                style={ringButtonStyle}
                accessibilityRole="button"
                accessibilityLabel={`${count} / ${BEAD_COUNT}`}
            >
                <Svg
                    width={RING_GEOMETRY.ringSize}
                    height={RING_GEOMETRY.ringSize}
                    viewBox={RING_GEOMETRY.viewBox}
                    style={styles.svgOverflow}
                    accessible={false}
                >
                    <Defs>
                        <RadialGradient
                            id="rudrakshaRaw"
                            cx={GRADIENT_CX}
                            cy={GRADIENT_CY}
                            r={GRADIENT_R}
                        >
                            <Stop offset="0%" stopColor={rawStart} />
                            <Stop offset="55%" stopColor={rawMid} />
                            <Stop offset="100%" stopColor={rawEnd} />
                        </RadialGradient>

                        <RadialGradient
                            id="rudrakshaActive"
                            cx={GRADIENT_CX}
                            cy={GRADIENT_CY}
                            r={GRADIENT_R}
                        >
                            <Stop offset="0%" stopColor={activeStart} />
                            <Stop offset="50%" stopColor={activeMid} />
                            <Stop offset="100%" stopColor={activeEnd} />
                        </RadialGradient>

                        <RadialGradient
                            id="rudrakshaSumeru"
                            cx={GRADIENT_CX}
                            cy={GRADIENT_CY}
                            r={GRADIENT_R}
                        >
                            <Stop offset="0%" stopColor={sumeruStart} />
                            <Stop offset="55%" stopColor={sumeruMid} />
                            <Stop offset="100%" stopColor={sumeruEnd} />
                        </RadialGradient>
                    </Defs>

                    <Circle
                        cx={RING_GEOMETRY.center}
                        cy={RING_GEOMETRY.center}
                        r={RING_GEOMETRY.trackRadius}
                        stroke={rawMid}
                        strokeWidth={1.3}
                        strokeOpacity={0.45}
                        fill={palette.transparent}
                    />

                    <Circle
                        cx={RING_GEOMETRY.center}
                        cy={RING_GEOMETRY.center}
                        r={RING_GEOMETRY.innerRadius}
                        fill={innerFill}
                        stroke={palette.secondary}
                        strokeWidth={1.1}
                        strokeOpacity={0.45}
                    />

                    <G>
                        {RING_GEOMETRY.coords.map(bead => {
                            const isFilled =
                                !bead.isSumeru &&
                                bead.index <= filledBeads;

                            const fillUrl = bead.isSumeru
                                ? 'url(#rudrakshaSumeru)'
                                : isFilled
                                    ? 'url(#rudrakshaActive)'
                                    : 'url(#rudrakshaRaw)';

                            return (
                                <G key={bead.index}>
                                    <Circle
                                        cx={bead.cx}
                                        cy={bead.cy}
                                        r={bead.r}
                                        fill={fillUrl}
                                    />

                                    {!bead.isSumeru && (
                                        <Line
                                            x1={bead.lineX1}
                                            y1={bead.lineY1}
                                            x2={bead.lineX2}
                                            y2={bead.lineY2}
                                            stroke={creaseStroke}
                                            strokeWidth={0.6}
                                            strokeOpacity={0.5}
                                        />
                                    )}
                                </G>
                            );
                        })}
                    </G>
                </Svg>

                <View
                    style={styles.centerOverlay}
                    pointerEvents="none"
                >
                    <Text
                        style={styles.countText}
                        allowFontScaling={false}
                    >
                        {count}
                    </Text>

                    <Text
                        style={styles.targetText}
                        allowFontScaling={false}
                    >
                        / {BEAD_COUNT}
                    </Text>

                    <Text
                        style={styles.hintText}
                        numberOfLines={1}
                        allowFontScaling={false}
                    >
                        {tapHint}
                    </Text>
                </View>
            </TouchableOpacity>

            <Text
                style={styles.belowLabel}
                allowFontScaling={false}
            >
                {belowLabel}
            </Text>
        </View>
    );
};

RudrakshaRing.displayName = 'RudrakshaRing';

export default memo(RudrakshaRing);
