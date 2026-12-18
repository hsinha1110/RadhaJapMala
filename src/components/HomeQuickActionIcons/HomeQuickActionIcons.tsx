import React, { memo, useMemo } from 'react';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { Colors } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import { HomeQuickActionIconProps, JapDot } from '@/components/HomeQuickActionIcons/HomeQuickActionIconsProps';

const SVG_VIEW_BOX = '0 0 24 24';
const DEFAULT_SIZE = 40;
const JAP_DOT_COUNT = 8;
const JAP_CENTER = 12;
const JAP_RADIUS = 8;

const JAP_DOTS: ReadonlyArray<JapDot> = Array.from(
    { length: JAP_DOT_COUNT },
    (_, idx) => {
        const angle = (idx * Math.PI * 2) / JAP_DOT_COUNT - Math.PI / 2;
        return {
            x: JAP_CENTER + JAP_RADIUS * Math.cos(angle),
            y: JAP_CENTER + JAP_RADIUS * Math.sin(angle),
        };
    },
);

const HomeQuickActionIcons: React.FC<HomeQuickActionIconProps> = ({
    name,
    theme = 'light',
    color,
    size = DEFAULT_SIZE,
}) => {
    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const iconSize = useMemo(() => moderateScale(size), [size]);
    const strokeColor = color ?? palette.headerBadgeIcon;

    switch (name) {
        case 'jap':
        case 'japCounter':
            return (
                <Svg
                    width={iconSize}
                    height={iconSize}
                    viewBox={SVG_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <Circle
                        cx={JAP_CENTER}
                        cy={JAP_CENTER}
                        r={JAP_RADIUS}
                        stroke={strokeColor}
                        strokeWidth={1.75}
                    />
                    {JAP_DOTS.map((b, i) => (
                        <Circle
                            key={i}
                            cx={b.x}
                            cy={b.y}
                            r={i === 0 ? 2.5 : 1.85}
                            fill={i === 0 ? palette.primary : strokeColor}
                        />
                    ))}
                </Svg>
            );

        case 'mala':
        case 'malaMode':
            return (
                <Svg
                    width={iconSize}
                    height={iconSize}
                    viewBox={SVG_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <Circle
                        cx="12"
                        cy="12.5"
                        r="8"
                        stroke={strokeColor}
                        strokeWidth={1.75}
                        fill={palette.accent}
                    />
                    <Circle
                        cx="12"
                        cy="12.5"
                        r="4.2"
                        stroke={strokeColor}
                        strokeWidth={1.45}
                        strokeDasharray="2.2 2.2"
                    />
                    <Circle cx="12" cy="12.5" r="1.6" fill={palette.primary} />
                    <Path
                        d="M12 2.8V4.6"
                        stroke={palette.primary}
                        strokeWidth={1.85}
                        strokeLinecap="round"
                    />
                </Svg>
            );

        case 'mantra':
            return (
                <Svg
                    width={iconSize}
                    height={iconSize}
                    viewBox={SVG_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <Circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke={strokeColor}
                        strokeWidth={1.75}
                        fill={palette.accent}
                    />
                    <Path
                        d="M7.5 11.5C7.5 9.8 9.2 8.8 10.7 9.5C11.7 10 12 11.2 11.4 12.2C10.9 13 9.7 13.3 9 13.9C8.2 14.5 8.4 15.8 9.5 16.2C11 16.7 12.9 15.8 13.5 14.2C14 12.8 15.4 12.2 16.6 12.9C17.6 13.5 17.8 14.9 17 15.8"
                        stroke={strokeColor}
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <Circle cx="15.8" cy="8.2" r="1.25" fill={palette.primary} />
                </Svg>
            );

        case 'aarti':
            return (
                <Svg
                    width={iconSize}
                    height={iconSize}
                    viewBox={SVG_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <Path
                        d="M12 4.5C10.4 6.6 9.8 8.2 10.6 9.8C11.1 10.8 12.5 11.2 13.4 10.4C14.3 9.6 14.1 7.6 12 4.5Z"
                        fill={palette.primary}
                    />
                    <Path
                        d="M5.5 12.5H18.5C18.2 15.8 15.5 18 12 18C8.5 18 5.8 15.8 5.5 12.5Z"
                        stroke={strokeColor}
                        strokeWidth={1.75}
                        fill={palette.accent}
                        strokeLinejoin="round"
                    />
                    <Path
                        d="M8.5 19.5H15.5"
                        stroke={strokeColor}
                        strokeWidth={1.85}
                        strokeLinecap="round"
                    />
                </Svg>
            );

        case 'diary':
        case 'bhaktiDiary':
            return (
                <Svg
                    width={iconSize}
                    height={iconSize}
                    viewBox={SVG_VIEW_BOX}
                    fill="none"
                    accessible={false}
                >
                    <G>
                        <Path
                            d="M6.5 4.5H17.5C18.3 4.5 19 5.2 19 6V18C19 18.8 18.3 19.5 17.5 19.5H6.5C5.7 19.5 5 18.8 5 18V6C5 5.2 5.7 4.5 6.5 4.5Z"
                            stroke={strokeColor}
                            strokeWidth={1.75}
                            fill={palette.accent}
                        />
                        <Path
                            d="M8.5 4.5V19.5"
                            stroke={strokeColor}
                            strokeWidth={1.75}
                        />
                        <Path
                            d="M11.5 9H16"
                            stroke={strokeColor}
                            strokeWidth={1.6}
                            strokeLinecap="round"
                        />
                        <Path
                            d="M11.5 12.5H16"
                            stroke={strokeColor}
                            strokeWidth={1.6}
                            strokeLinecap="round"
                        />
                    </G>
                </Svg>
            );

        default:
            return null;
    }
};

HomeQuickActionIcons.displayName = 'HomeQuickActionIcons';

export default memo(HomeQuickActionIcons);