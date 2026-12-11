import React, { memo, useMemo } from 'react';
import { Animated, Image, Text, TouchableOpacity, View } from 'react-native';
import useJapCounterStyles, {
    GURU_BEAD_SIZE,
    MALA_BEAD_SIZE,
    MALA_RING_SIZE,
} from '@/screens/main/JapCounter/styles';
import { MalaRingProps } from '@/navigation/types';

const useMalaBeads = (count: number, totalBeads: number) =>
    useMemo(() => {
        const safeCount = Math.max(0, count);
        const currentStepIndex = safeCount > 0 ? (safeCount - 1) % totalBeads : -1;
        const activeBeadCount = safeCount > 0 ? currentStepIndex + 1 : 0;
        const center = MALA_RING_SIZE / 2;
        const radius = MALA_RING_SIZE / 2 - GURU_BEAD_SIZE * 1.15;

        return Array.from({ length: totalBeads }, (_, index) => {
            const angle = (index / totalBeads) * Math.PI * 2 - Math.PI / 2;
            const isGuru = index === 0;
            const size = isGuru ? GURU_BEAD_SIZE : MALA_BEAD_SIZE;

            return {
                key: `bead-${index}`,
                x: center + Math.cos(angle) * radius,
                y: center + Math.sin(angle) * radius,
                size,
                isGuru,
                isCompletedBead: index < activeBeadCount,
                isCurrentStep: index === currentStepIndex,
            };
        });
    }, [count, totalBeads]);

const MalaRingComponent: React.FC<MalaRingProps> = ({
    palette,
    language,
    count,
    targetCount,
    totalBeads,
    isMalaTapEnabled,
    radhaAccentText,
    hintText,
    floatingText,
    burst,
    animatedOpacity,
    animatedTranslateY,
    animatedScale,
    centerImage = null,
    onPressRing,
}) => {
    const s = useJapCounterStyles(palette, language);
    const beads = useMalaBeads(count, totalBeads);
    const Wrapper = isMalaTapEnabled ? TouchableOpacity : View;

    return (
        <Wrapper
            style={s.ringTouchable}
            {...(isMalaTapEnabled ? { activeOpacity: 0.88, onPress: onPressRing } : {})}
        >
            <View style={s.ringContainer}>
                {beads.map(bead => {
                    const beadStyle = bead.isGuru
                        ? s.beadGuru
                        : bead.isCompletedBead
                            ? s.beadCompleted
                            : s.beadPending;

                    return (
                        <View
                            key={bead.key}
                            style={[
                                s.beadOuter,
                                {
                                    width: bead.size,
                                    height: bead.size,
                                    borderRadius: bead.size / 2,
                                    left: bead.x - bead.size / 2,
                                    top: bead.y - bead.size / 2,
                                },
                                beadStyle,
                                bead.isCurrentStep && s.beadCurrent,
                            ]}
                        >
                            <View style={s.beadHighlight} />
                        </View>
                    );
                })}

                <View style={s.ringInnerDisc}>
                    {centerImage ? (
                        <>
                            <Image source={centerImage} style={s.ringCenterImage} resizeMode="cover" />
                            <View style={s.ringCenterScrim} />
                        </>
                    ) : null}
                    <View style={s.ringCenter}>
                        <Text style={s.ringRadhaAccent} numberOfLines={1}>{radhaAccentText}</Text>
                        <Text style={s.countText}>{count}</Text>
                        <Text style={s.targetText}>/ {targetCount}</Text>
                        <Text style={s.tapHintText} numberOfLines={1}>{hintText}</Text>
                    </View>
                </View>

                <Animated.View
                    pointerEvents="none"
                    style={[
                        s.floatingNaamWrap,
                        {
                            opacity: animatedOpacity,
                            transform: [
                                { translateX: burst.offsetX },
                                { translateY: animatedTranslateY },
                                { scale: animatedScale },
                            ],
                        },
                    ]}
                >
                    <Text style={[s.floatingNaamText, { color: burst.color }]} numberOfLines={1}>
                        {floatingText}
                    </Text>
                </Animated.View>
            </View>
        </Wrapper>
    );
};

export default memo(MalaRingComponent);