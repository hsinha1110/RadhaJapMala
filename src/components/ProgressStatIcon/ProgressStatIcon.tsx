import React, { memo, useMemo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { commonColors } from '@/styles/colors';
import { ProgressIconName } from '@/navigation/types';
import { ProgressStatIconProps } from '@/components/ProgressStatIcon/ProgressStatIconProps';

const SVG_VIEW_BOX = '0 0 24 24';
const DEFAULT_SIZE = 20;
const STROKE_WIDTH = 1.8;
const STROKE_CAP = 'round' as const;
const STROKE_JOIN = 'round' as const;

const HERO_STAT_PATHS: Record<ProgressIconName, ReadonlyArray<string>> = Object.freeze({
    malas: Object.freeze([
        'M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z',
    ]),
    goal: Object.freeze([
        'M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5',
    ]),
    streak: Object.freeze([
        'M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z',
        'M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z',
    ]),
    bestDay: Object.freeze([
        'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228m5.99-2.292a48.667 48.667 0 0 0-7.5 0m7.5 0c.982.143 1.954.317 2.916.52A6.003 6.003 0 0 1 16.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a48.497 48.497 0 0 1-2.778 2.292m-5.99 0a48.497 48.497 0 0 0 2.778 2.292',
    ]),
    totalJap: Object.freeze([
        'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z',
    ]),
    dailyAvg: Object.freeze([
        'M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h16.5M3.75 3h16.5m0 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605',
    ]),
    totalDays: Object.freeze([
        'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
    ]),
    activeDays: Object.freeze([
        'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    ]),
});

const ProgressStatIcon: React.FC<ProgressStatIconProps> = ({
    name,
    size = DEFAULT_SIZE,
    color = commonColors.secondary,
}) => {
    const paths = HERO_STAT_PATHS[name] ?? HERO_STAT_PATHS.malas;

    const renderedPaths = useMemo(
        () =>
            paths.map((d, idx) => (
                <Path
                    key={`${String(name)}-${idx}`}
                    d={d}
                    stroke={color}
                    strokeWidth={STROKE_WIDTH}
                    strokeLinecap={STROKE_CAP}
                    strokeLinejoin={STROKE_JOIN}
                />
            )),
        [paths, name, color],
    );

    return (
        <Svg
            width={size}
            height={size}
            viewBox={SVG_VIEW_BOX}
            fill="none"
            accessible={false}
        >
            {renderedPaths}
        </Svg>
    );
};

ProgressStatIcon.displayName = 'ProgressStatIcon';

export default memo(ProgressStatIcon);