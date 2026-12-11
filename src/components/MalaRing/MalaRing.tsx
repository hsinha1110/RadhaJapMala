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
        const safeTotal = Math.max(1, totalBeads);
        const safeCount = Math.max(0, count);
        const currentStepIndex = safeCount > 0 ? (safeCount - 1) % safeTotal : -1;
        const activeBeadCount = safeCount > 0 ? currentStepIndex + 1 : 0;

        const center = MALA_RING_SIZE / 2;
        const maxGuruSize = Math.max(10, Math.min(GURU_BEAD_SIZE, 16));
        const radius = MALA_RING_SIZE / 2 - maxGuruSize * 1.15;

        const circumference = 2 * Math.PI * radius;
        const maxSafeBeadDiameter = Math.max(5, Math.floor((circumference / safeTotal) * 0.78));
        const baseBeadSize =
            safeTotal >= 90
                ? Math.min(MALA_BEAD_SIZE, maxSafeBeadDiameter)
                : MALA_BEAD_SIZE;
        const guruSize =
            safeTotal >= 90
                ? Math.min(maxGuruSize, Math.max(baseBeadSize + 3, Math.round(maxSafeBeadDiameter * 1.35)))
                : GURU_BEAD_SIZE;

        return Array.from({ length: safeTotal }, (_, index) => {
            const angle = (index / safeTotal) * Math.PI * 2 - Math.PI / 2;
            const isGuru = index === 0;
            const size = isGuru ? guruSize : baseBeadSize;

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

                    // Solid fill override taaki active/current beads hamesha filled dikhein
                    const filledOverride = bead.isCurrentStep
                        ? {
                            backgroundColor: palette.buttonPrimary,
                            borderColor: palette.secondary,
                            borderWidth: 1.5,
                            opacity: 1,
                        }
                        : bead.isCompletedBead
                            ? {
                                backgroundColor: palette.secondary,
                                borderColor: palette.buttonPrimary,
                                borderWidth: 1,
                                opacity: 1,
                            }
                            : bead.isGuru
                                ? {
                                    opacity: 1,
                                }
                                : {
                                    opacity: 0.55,
                                };
                    const highlightSize = bead.isCurrentStep
                        ? Math.max(3, Math.round(bead.size * 0.58))
                        : Math.max(2, Math.round(bead.size * 0.48));
                    const showFillDot = bead.isCompletedBead || bead.isCurrentStep || bead.isGuru;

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
                                filledOverride,
                                bead.isCurrentStep && s.beadCurrent,
                            ]}
                        >
                            {showFillDot ? (
                                <View
                                    style={[
                                        s.beadHighlight,
                                        {
                                            width: highlightSize,
                                            height: highlightSize,
                                            borderRadius: highlightSize / 2,
                                            backgroundColor: '#FFFDF7',
                                            opacity: bead.isCurrentStep ? 0.95 : 0.72,
                                        },
                                    ]}
                                />
                            ) : null}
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