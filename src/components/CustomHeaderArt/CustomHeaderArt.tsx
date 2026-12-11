import React, { memo, useMemo } from 'react';
import Svg, {
    Defs,
    LinearGradient,
    Stop,
    Path,
} from 'react-native-svg';

import {
    AppColors,
    Colors,
    ThemeType,
    commonColors,
} from '@/styles/colors';
import { verticalScale } from '@/styles/scaling';
import { CurvedHeaderArtProps } from '@/navigation/types';
import useCurvedHeaderArtStyles from './styles';

interface ExtendedCurvedHeaderArtProps extends CurvedHeaderArtProps {
    theme?: ThemeType;
}

const CurvedHeaderArt: React.FC<ExtendedCurvedHeaderArtProps> = ({
    width,
    contentHeight,
    curveHeight,
    theme = 'light',
    gradientId = 'headerPurpleGrad',
    goldGradientId = 'headerGoldWaveGrad',
    style,
}) => {
    const styles = useCurvedHeaderArtStyles();

    const safeWidth = Math.max(width, 200);
    const bodyBottom = contentHeight;
    const dipY = contentHeight + curveHeight;
    const totalHeight = dipY + verticalScale(3);

    const palette = (Colors[theme] ?? Colors.light) as AppColors;

    const gradientStops = useMemo(() => {
        if (theme === 'dark') {
            return {
                start: palette.primary ?? '#240836',
                mid: palette.primary ?? '#3B0D54',
                end: palette.headerGradEnd ?? commonColors.headerGradEnd,
            };
        }

        if (theme === 'purple') {
            return {
                start: palette.headerGradStart ?? commonColors.headerGradStart,
                mid: palette.headerGradMid ?? commonColors.headerGradMid,
                end: palette.headerGradEnd ?? commonColors.headerGradEnd,
            };
        }

        return {
            start: commonColors.headerGradStart,
            mid: commonColors.headerGradMid,
            end: commonColors.headerGradEnd,
        };
    }, [theme, palette]);

    const { mainBodyPath, goldWavePath } = useMemo(() => {
        const bodyPath = [
            `M 0 0`,
            `L ${safeWidth} 0`,
            `L ${safeWidth} ${bodyBottom * 0.78}`,
            `Q ${safeWidth * 0.55} ${dipY + verticalScale(4)} 0 ${bodyBottom * 0.94}`,
            `Z`,
        ].join(' ');

        const wavePath = [
            `M 0 ${bodyBottom * 0.92}`,
            `Q ${safeWidth * 0.55} ${dipY + verticalScale(1.5)} ${safeWidth} ${bodyBottom * 0.76}`,
            `L ${safeWidth} ${bodyBottom * 0.79}`,
            `Q ${safeWidth * 0.55} ${dipY + verticalScale(4.5)} 0 ${bodyBottom * 0.95}`,
            `Z`,
        ].join(' ');

        return {
            mainBodyPath: bodyPath,
            goldWavePath: wavePath,
        };
    }, [safeWidth, bodyBottom, dipY]);

    return (
        <Svg
            width={safeWidth}
            height={totalHeight}
            viewBox={`0 0 ${safeWidth} ${totalHeight}`}
            pointerEvents="none"
            style={[styles.svg, style]}
        >
            <Defs>
                <LinearGradient
                    id={gradientId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="65%"
                >
                    <Stop offset="0%" stopColor={gradientStops.start} />
                    <Stop offset="52%" stopColor={gradientStops.mid} />
                    <Stop offset="100%" stopColor={gradientStops.end} />
                </LinearGradient>

                <LinearGradient
                    id={goldGradientId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                >
                    <Stop
                        offset="0%"
                        stopColor={commonColors.goldWaveStart}
                    />
                    <Stop
                        offset="50%"
                        stopColor={commonColors.goldWaveMid}
                    />
                    <Stop
                        offset="100%"
                        stopColor={commonColors.goldWaveEnd}
                    />
                </LinearGradient>
            </Defs>

            <Path
                d={mainBodyPath}
                fill={`url(#${gradientId})`}
            />

            <Path
                d={goldWavePath}
                fill={`url(#${goldGradientId})`}
            />
        </Svg>
    );
};

export default memo(CurvedHeaderArt);