import React, { memo, useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { Colors } from '@/styles/colors';
import {
  IconSpec,
  MalaActionIconName,
  MalaActionIconProps,
  RectSpec,
} from '@/components/MalaActionIcon/MalaActionIconProps';

const SVG_VIEW_BOX = '0 0 24 24';
const DEFAULT_SIZE = 20;
const DEFAULT_ICON_COLOR = Colors.light.purple;
const STROKE_JOIN = 'round' as const;
const STROKE_CAP = 'round' as const;
const MAX_CACHE_ENTRIES = 32;

const PHONE_RECT: RectSpec = {
  x: 7.5,
  y: 4.5,
  width: 9,
  height: 15,
  rx: 1.8,
  strokeWidth: 1.9,
};

const ICON_SPECS: Record<MalaActionIconName, IconSpec> = {
  volume: {
    paths: [
      { d: 'M11 5L6 9H2V15H6L11 19V5Z', strokeWidth: 1.8, filled: true },
      {
        d: 'M15.54 8.46C16.4774 9.39764 17.004 10.6692 17.004 11.995C17.004 13.3208 16.4774 14.5924 15.54 15.53',
        strokeWidth: 2,
      },
      {
        d: 'M19.07 4.93C20.9447 6.80528 21.9979 9.34836 21.9979 12C21.9979 14.6516 20.9447 17.1947 19.07 19.07',
        strokeWidth: 2,
      },
    ],
  },
  volumeX: {
    paths: [
      { d: 'M11 5L6 9H2V15H6L11 19V5Z', strokeWidth: 1.8, filled: true },
      { d: 'M22 9L16 15', strokeWidth: 2 },
      { d: 'M16 9L22 15', strokeWidth: 2 },
    ],
  },
  vibrateOn: {
    rect: PHONE_RECT,
    paths: [
      { d: 'M4 8.5L2 10.5L4 12.5L2 14.5L4 16.5', strokeWidth: 1.9 },
      { d: 'M20 8.5L22 10.5L20 12.5L22 14.5L20 16.5', strokeWidth: 1.9 },
    ],
  },
  vibrateOff: {
    rect: PHONE_RECT,
    paths: [],
  },
  reset: {
    paths: [
      { d: 'M3 12A9 9 0 1 0 5.64 5.64L3 8', strokeWidth: 2 },
      { d: 'M3 3V8H8', strokeWidth: 2 },
    ],
  },
};

const ELEMENT_CACHE = new Map<string, React.ReactElement[]>();

const getCachedElements = (
  resolvedName: MalaActionIconName,
  spec: IconSpec,
  resolvedColor: string,
): React.ReactElement[] => {
  const cacheKey = `${resolvedName}:${resolvedColor}`;
  const cached = ELEMENT_CACHE.get(cacheKey);
  if (cached) {
    ELEMENT_CACHE.delete(cacheKey);
    ELEMENT_CACHE.set(cacheKey, cached);
    return cached;
  }

  const elements: React.ReactElement[] = [];

  if (spec.rect) {
    const { x, y, width, height, rx, strokeWidth } = spec.rect;
    elements.push(
      <Rect
        key={`${resolvedName}-rect`}
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        stroke={resolvedColor}
        strokeWidth={strokeWidth}
      />,
    );
  }

  for (let i = 0; i < spec.paths.length; i += 1) {
    const p = spec.paths[i];
    elements.push(
      <Path
        key={`${resolvedName}-path-${i}`}
        d={p.d}
        fill={p.filled ? resolvedColor : 'none'}
        stroke={resolvedColor}
        strokeWidth={p.strokeWidth}
        strokeLinecap={STROKE_CAP}
        strokeLinejoin={STROKE_JOIN}
      />,
    );
  }

  if (ELEMENT_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ELEMENT_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      ELEMENT_CACHE.delete(oldestKey);
    }
  }
  ELEMENT_CACHE.set(cacheKey, elements);
  return elements;
};

const areIconPropsEqual = (
  prev: MalaActionIconProps,
  next: MalaActionIconProps,
): boolean =>
  prev.name === next.name &&
  prev.color === next.color &&
  prev.size === next.size;

const MalaActionIcon: React.FC<MalaActionIconProps> = ({
  name,
  color = DEFAULT_ICON_COLOR,
  size = DEFAULT_SIZE,
}) => {
  const resolvedName: MalaActionIconName =
    name && name in ICON_SPECS ? name : 'reset';
  const resolvedColor = color || DEFAULT_ICON_COLOR;
  const spec = ICON_SPECS[resolvedName];

  const renderedElements = useMemo(
    () => getCachedElements(resolvedName, spec, resolvedColor),
    [resolvedName, spec, resolvedColor],
  );

  return (
    <Svg
      width={size}
      height={size}
      viewBox={SVG_VIEW_BOX}
      fill="none"
      accessible={false}
    >
      {renderedElements}
    </Svg>
  );
};

MalaActionIcon.displayName = 'MalaActionIcon';

export default memo(MalaActionIcon, areIconPropsEqual);