import React, { memo, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Svg, {
    Circle,
    Defs,
    G,
    Line,
    RadialGradient,
    Stop,
} from 'react-native-svg';
import { AppColors } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import { MALA_BEADS_COUNT } from '@/constants/data';

interface RudrakshaRingProps {
    count: number;
    tapHint: string;
    belowLabel: string;
    palette: AppColors;
    styles: Record<string, any>;
    onTap: () => void;
}

const RudrakshaRing: React.FC<RudrakshaRingProps> = ({
    count,
    tapHint,
    belowLabel,
    palette,
    styles,
    onTap,
}) => {
    const ringSize = Math.round(moderateScale(246));
    const center = ringSize / 2;
    const beadRadius = moderateScale(3.0);
    const sumeruRadius = moderateScale(5.0);
    const trackRadius = center - sumeruRadius - moderateScale(5);

    const clampedCount = Math.max(0, Math.min(count, MALA_BEADS_COUNT));
    const filledBeads = Math.round(
        (clampedCount / MALA_BEADS_COUNT) * MALA_BEADS_COUNT,
    );

    const beads = useMemo(() => {
        return Array.from({ length: MALA_BEADS_COUNT }, (_, index) => {
            const angleDeg = -90 + (index * 360) / MALA_BEADS_COUNT;
            const angleRad = (angleDeg * Math.PI) / 180;
            const cx = center + trackRadius * Math.cos(angleRad);
            const cy = center + trackRadius * Math.sin(angleRad);
            const isSumeru = index === 0;
            const isFilled = index > 0 && index <= filledBeads;

            return {
                index,
                cx,
                cy,
                isSumeru,
                isFilled,
            };
        });
    }, [center, trackRadius, filledBeads]);

    return (
        <View style={styles.ringSection}>
            <TouchableOpacity
                activeOpacity={0.92}
                onPress={onTap}
                style={[styles.ringButton, { width: ringSize, height: ringSize }]}
            >
                <Svg
                    width={ringSize}
                    height={ringSize}
                    viewBox={`0 0 ${ringSize} ${ringSize}`}
                    style={styles.svgOverflow}
                >
                    <Defs>
                        <RadialGradient id="rudrakshaRaw" cx="35%" cy="30%" r="68%">
                            <Stop offset="0%" stopColor={palette.gray300} />
                            <Stop offset="55%" stopColor={palette.gray400} />
                            <Stop offset="100%" stopColor={palette.gray500} />
                        </RadialGradient>

                        <RadialGradient id="rudrakshaActive" cx="35%" cy="30%" r="68%">
                            <Stop offset="0%" stopColor={palette.accent} />
                            <Stop offset="50%" stopColor={palette.secondary} />
                            <Stop offset="100%" stopColor={palette.headerBadgeIcon} />
                        </RadialGradient>

                        <RadialGradient id="rudrakshaSumeru" cx="35%" cy="30%" r="68%">
                            <Stop offset="0%" stopColor={palette.headerGoldTrim} />
                            <Stop offset="55%" stopColor={palette.warning} />
                            <Stop offset="100%" stopColor={palette.primary} />
                        </RadialGradient>
                    </Defs>

                    <Circle
                        cx={center}
                        cy={center}
                        r={trackRadius}
                        stroke={palette.gray400}
                        strokeWidth={1.3}
                        strokeOpacity={0.45}
                        fill={palette.transparent}
                    />

                    <Circle
                        cx={center}
                        cy={center}
                        r={trackRadius - sumeruRadius - moderateScale(6)}
                        fill={palette.creamBg}
                        stroke={palette.secondary}
                        strokeWidth={1.1}
                        strokeOpacity={0.45}
                    />

                    <G>
                        {beads.map(bead => {
                            const fillUrl = bead.isSumeru
                                ? 'url(#rudrakshaSumeru)'
                                : bead.isFilled
                                    ? 'url(#rudrakshaActive)'
                                    : 'url(#rudrakshaRaw)';
                            const r = bead.isSumeru ? sumeruRadius : beadRadius;

                            return (
                                <G key={bead.index}>
                                    <Circle cx={bead.cx} cy={bead.cy} r={r} fill={fillUrl} />
                                    {!bead.isSumeru && (
                                        <Line
                                            x1={bead.cx - r * 0.45}
                                            y1={bead.cy - r * 0.45}
                                            x2={bead.cx + r * 0.45}
                                            y2={bead.cy + r * 0.45}
                                            stroke={palette.gray600}
                                            strokeWidth={0.6}
                                            strokeOpacity={0.5}
                                        />
                                    )}
                                </G>
                            );
                        })}
                    </G>
                </Svg>

                <View style={styles.centerOverlay} pointerEvents="none">
                    <Text style={styles.countText}>{count}</Text>
                    <Text style={styles.targetText}>/ {MALA_BEADS_COUNT}</Text>
                    <Text style={styles.hintText} numberOfLines={1}>
                        {tapHint}
                    </Text>
                </View>
            </TouchableOpacity>

            <Text style={styles.belowLabel}>{belowLabel}</Text>
        </View>
    );
};

export default memo(RudrakshaRing);