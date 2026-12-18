
import React, { memo, useMemo } from 'react';

import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path,
  Rect,
} from 'react-native-svg';

import {
  AppColors,
  Colors,
  ThemeType,
  commonColors,
} from '@/styles/colors';

import { verticalScale } from '@/styles/scaling';
import { CurvedHeaderArtProps } from '@/navigation/types';
import headerStyles from './styles';

export type HeaderLangCode =
  | 'hi'
  | 'en'
  | 'mr'
  | 'gu'
  | 'bn'
  | 'ta';

interface ExtendedCurvedHeaderArtProps
  extends CurvedHeaderArtProps {
  theme?: ThemeType;
  language?: HeaderLangCode | string;
}

const MIN_HEADER_WIDTH = 200;
const WHITE_BACKGROUND = '#FFFFFF';

const CurvedHeaderArt: React.FC<ExtendedCurvedHeaderArtProps> = ({
  width,
  contentHeight,
  curveHeight,
  theme = 'light',
  gradientId = 'headerPurpleGrad',
  goldGradientId = 'headerGoldWaveGrad',
  style,
}) => {
  const safeWidth = Math.max(width, MIN_HEADER_WIDTH);

  const bodyBottom = contentHeight;
  const dipY = contentHeight + curveHeight;

  const totalHeight = dipY + verticalScale(3);

  const viewBox = `0 0 ${safeWidth} ${totalHeight}`;

  const palette = (Colors[theme] ?? Colors.light) as AppColors;

  const gradientStops = useMemo(() => {
    if (theme === 'dark') {
      return {
        start: palette.purpleDeep ?? palette.primary,
        mid: palette.purpleRich ?? palette.primary,
        end:
          palette.headerGradEnd ??
          commonColors.headerGradEnd,
      };
    }

    return {
      start:
        palette.headerGradStart ??
        commonColors.headerGradStart,
      mid:
        palette.headerGradMid ??
        commonColors.headerGradMid,
      end:
        palette.headerGradEnd ??
        commonColors.headerGradEnd,
    };
  }, [theme, palette]);

  const goldStops = useMemo(
    () => ({
      start:
        palette.goldWaveStart ??
        commonColors.goldWaveStart,
      mid:
        palette.goldWaveMid ??
        commonColors.goldWaveMid,
      end:
        palette.goldWaveEnd ??
        commonColors.goldWaveEnd,
    }),
    [palette],
  );

  const {
    mainBodyPath,
    goldWavePath,
  } = useMemo(() => {
    const waveOffset1 = verticalScale(1.5);
    const waveOffset2 = verticalScale(4);
    const waveOffset3 = verticalScale(4.5);

    const bodyPath = [
      'M 0 0',
      `L ${safeWidth} 0`,
      `L ${safeWidth} ${bodyBottom * 0.78}`,
      `Q ${safeWidth * 0.55} ${dipY + waveOffset2} 0 ${bodyBottom * 0.94}`,
      'Z',
    ].join(' ');

    const wavePath = [
      `M 0 ${bodyBottom * 0.92}`,
      `Q ${safeWidth * 0.55} ${dipY + waveOffset1} ${safeWidth} ${bodyBottom * 0.76}`,
      `L ${safeWidth} ${bodyBottom * 0.79}`,
      `Q ${safeWidth * 0.55} ${dipY + waveOffset3} 0 ${bodyBottom * 0.95}`,
      'Z',
    ].join(' ');

    return {
      mainBodyPath: bodyPath,
      goldWavePath: wavePath,
    };
  }, [
    safeWidth,
    bodyBottom,
    dipY,
  ]);

  const svgStyle = useMemo(
    () =>
      style
        ? [headerStyles.svg, style]
        : headerStyles.svg,
    [style],
  );

  return (
    <Svg
      width={safeWidth}
      height={totalHeight}
      viewBox={viewBox}
      pointerEvents="none"
      accessible={false}
      style={svgStyle}
    >
      <Defs>
        <LinearGradient
          id={gradientId}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="65%"
        >
          <Stop
            offset="0%"
            stopColor={gradientStops.start}
          />

          <Stop
            offset="52%"
            stopColor={gradientStops.mid}
          />

          <Stop
            offset="100%"
            stopColor={gradientStops.end}
          />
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
            stopColor={goldStops.start}
          />

          <Stop
            offset="50%"
            stopColor={goldStops.mid}
          />

          <Stop
            offset="100%"
            stopColor={goldStops.end}
          />
        </LinearGradient>
      </Defs>

      {/* White background below curved header */}
      <Rect
        x={0}
        y={0}
        width={safeWidth}
        height={totalHeight}
        fill={WHITE_BACKGROUND}
      />

      {/* Purple header */}
      <Path
        d={mainBodyPath}
        fill={`url(#${gradientId})`}
      />

      {/* Gold curved border */}
      <Path
        d={goldWavePath}
        fill={`url(#${goldGradientId})`}
      />
    </Svg>
  );
};

CurvedHeaderArt.displayName = 'CurvedHeaderArt';

export default memo(CurvedHeaderArt);
