import React, { memo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

export type MalaActionIconName =
  | 'volume'
  | 'volumeX'
  | 'vibrateOn'
  | 'vibrateOff'
  | 'reset';

interface MalaActionIconProps {
  name: MalaActionIconName;
  color: string;
  size?: number;
}

const MalaActionIcon: React.FC<MalaActionIconProps> = ({
  name,
  color,
  size = 20,
}) => {
  if (name === 'volume') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M11 5L6 9H2V15H6L11 19V5Z"
          fill={color}
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M15.54 8.46C16.4774 9.39764 17.004 10.6692 17.004 11.995C17.004 13.3208 16.4774 14.5924 15.54 15.53"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M19.07 4.93C20.9447 6.80528 21.9979 9.34836 21.9979 12C21.9979 14.6516 20.9447 17.1947 19.07 19.07"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  if (name === 'volumeX') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M11 5L6 9H2V15H6L11 19V5Z"
          fill={color}
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M22 9L16 15"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M16 9L22 15"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  if (name === 'vibrateOn') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M4 8.5L2 10.5L4 12.5L2 14.5L4 16.5"
          stroke={color}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M20 8.5L22 10.5L20 12.5L22 14.5L20 16.5"
          stroke={color}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Rect
          x="7.5"
          y="4.5"
          width="9"
          height="15"
          rx="1.8"
          stroke={color}
          strokeWidth={1.9}
        />
      </Svg>
    );
  }

  if (name === 'vibrateOff') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect
          x="7.5"
          y="4.5"
          width="9"
          height="15"
          rx="1.8"
          stroke={color}
          strokeWidth={1.9}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12A9 9 0 1 0 5.64 5.64L3 8"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M3 3V8H8"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default memo(MalaActionIcon);