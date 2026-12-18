import React, { memo, useMemo } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Colors } from '@/styles/colors';
import { scale } from '@/styles/scaling';

export type AppIconName =
    | 'home'
    | 'mantras'
    | 'aartis'
    | 'diary'
    | 'settings'
    | 'about'
    | 'back'
    | 'menu'
    | 'jap'
    | 'volumeOn'
    | 'volumeOff'
    | 'vibration';

interface IconDefinition {
    paths: ReadonlyArray<string>;
    evenOdd?: boolean;
}

const SVG_VIEW_BOX = '0 0 24 24';
const DEFAULT_ICON_COLOR = Colors.light.purple;
const MAX_PATH_CACHE_ENTRIES = 64;

const ICON_DEFINITIONS: Record<AppIconName, IconDefinition> = {
    home: {
        paths: [
            'M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z',
            'm12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z',
        ],
    },
    mantras: {
        paths: [
            'M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 .826.745A10.207 10.207 0 0 1 6 18.75c1.996 0 3.826.573 5.374 1.563a.75.75 0 0 0 1.126-.65V5.25a.75.75 0 0 0-.5-.717Z',
            'M13.5 5.25v14.413a.75.75 0 0 0 1.126.65A10.175 10.175 0 0 1 20 18.75c.996 0 1.958.143 2.865.41a.75.75 0 0 0 .96-.72V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 19.075 3a9.707 9.707 0 0 0-5.25 1.533.75.75 0 0 0-.325.717Z',
        ],
    },
    aartis: {
        paths: [
            'M19.952 1.651a.75.75 0 0 1 .298.599V16.303a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.403-4.909l2.3-.657a.75.75 0 0 0 .55-.721V6.968l-8.25 2.357v9.128a3 3 0 0 1-2.176 2.884l-1.32.377a2.553 2.553 0 1 1-1.402-4.909l2.3-.657a.75.75 0 0 0 .55-.721V5.25a.75.75 0 0 1 .548-.721l9.75-2.786a.75.75 0 0 1 .451-.092Z',
        ],
    },
    diary: {
        evenOdd: true,
        paths: [
            'M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z',
        ],
    },
    settings: {
        evenOdd: true,
        paths: [
            'M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.498 7.498 0 0 0-.897.518c-.166.107-.33.1-.445.038l-.994-.535a1.875 1.875 0 0 0-2.282.422l-.815.968a1.875 1.875 0 0 0-.227 2.292l.582.966c.06.1.064.263-.014.43a7.534 7.534 0 0 0-.318 1.003c-.043.186-.162.307-.28.343l-1.08.327A1.875 1.875 0 0 0 1.5 13.53v1.266c0 .89.622 1.66 1.493 1.832l1.097.216c.12.024.248.133.306.313.112.351.25.69.413 1.015.083.165.087.326.028.426l-.565.976a1.875 1.875 0 0 0 .255 2.288l.832.953a1.875 1.875 0 0 0 2.287.397l.98-.56c.113-.065.276-.058.445.046.298.184.613.347.94.487.177.076.278.212.302.332l.203 1.099c.165.893.944 1.539 1.854 1.539h1.27c.91 0 1.689-.646 1.854-1.539l.203-1.099c.024-.12.125-.256.302-.332.327-.14.642-.303.94-.487.169-.104.332-.111.445-.046l.98.56a1.875 1.875 0 0 0 2.287-.397l.832-.953a1.875 1.875 0 0 0 .255-2.288l-.565-.976c-.059-.1-.055-.261.028-.426.163-.325.301-.664.413-1.015.058-.18.186-.289.306-.313l1.097-.216A1.875 1.875 0 0 0 22.5 14.796V13.53a1.875 1.875 0 0 0-1.397-1.812l-1.08-.327c-.118-.036-.237-.157-.28-.343a7.534 7.534 0 0 0-.318-1.003c-.078-.167-.074-.33-.014-.43l.582-.966a1.875 1.875 0 0 0-.227-2.292l-.815-.968a1.875 1.875 0 0 0-2.282-.422l-.994.535c-.115.062-.279.069-.445-.038a7.498 7.498 0 0 0-.897-.518c-.182-.088-.277-.228-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.266ZM12 15.75a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
        ],
    },
    about: {
        evenOdd: true,
        paths: [
            'M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 0 1 .67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 1 1-.671-1.34l.041-.022ZM12 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z',
        ],
    },
    back: {
        evenOdd: true,
        paths: [
            'M11.03 3.97a.75.75 0 0 1 0 1.06l-6.22 6.22H21a.75.75 0 0 1 0 1.5H4.81l6.22 6.22a.75.75 0 1 1-1.06 1.06l-7.5-7.5a.75.75 0 0 1 0-1.06l7.5-7.5a.75.75 0 0 1 1.06 0Z',
        ],
    },
    menu: {
        evenOdd: true,
        paths: [
            'M3 6.75A.75.75 0 0 1 3.75 6h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 6.75ZM3 12a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 12Zm0 5.25a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75a.75.75 0 0 1-.75-.75Z',
        ],
    },
    jap: {
        paths: [
            'M12 3a9 9 0 1 0 9 9 9.01 9.01 0 0 0-9-9Zm0 16.5a7.5 7.5 0 1 1 7.5-7.5 7.508 7.508 0 0 1-7.5 7.5Zm0-12a4.5 4.5 0 1 0 4.5 4.5A4.505 4.505 0 0 0 12 7.5Zm0 7.5a3 3 0 1 1 3-3 3.003 3.003 0 0 1-3 3Z',
        ],
    },
    volumeOn: {
        paths: [
            'M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.5A1.125 1.125 0 0 0 3.375 8.625v6.75a1.125 1.125 0 0 0 1.125 1.125h1.94l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z',
            'M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z',
        ],
    },
    volumeOff: {
        paths: [
            'M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.5A1.125 1.125 0 0 0 3.375 8.625v6.75a1.125 1.125 0 0 0 1.125 1.125h1.94l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06ZM17.22 9.22a.75.75 0 1 0-1.06 1.06L17.94 12l-1.78 1.72a.75.75 0 1 0 1.06 1.06L19 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L20.06 12l1.72-1.72a.75.75 0 0 0-1.06-1.06L19 10.94l-1.72-1.72Z',
        ],
    },
    vibration: {
        paths: [
            'M8.25 3.75A1.5 1.5 0 0 1 9.75 2.25h4.5a1.5 1.5 0 0 1 1.5 1.5v16.5a1.5 1.5 0 0 1-1.5 1.5h-4.5a1.5 1.5 0 0 1-1.5-1.5V3.75ZM11.25 18.75a.75.75 0 0 0 0 1.5h1.5a.75.75 0 0 0 0-1.5h-1.5Z',
            'M4.53 7.72a.75.75 0 0 1 0 1.06 4.5 4.5 0 0 0 0 6.364.75.75 0 0 1-1.06 1.06 6 6 0 0 1 0-8.484.75.75 0 0 1 1.06 0Zm14.94 0a.75.75 0 0 1 1.06 0 6 6 0 0 1 0 8.484.75.75 0 0 1-1.06-1.06 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z',
        ],
    },
};

export interface AppSvgIconProps {
    name: AppIconName;
    color?: string;
    size?: number;
    style?: StyleProp<ViewStyle>;
}

const PATH_CACHE = new Map<string, React.ReactElement[]>();

const getCachedPaths = (
    resolvedName: AppIconName,
    definition: IconDefinition,
    resolvedColor: string,
): React.ReactElement[] => {
    const fillRule = definition.evenOdd ? 'evenodd' : undefined;
    const cacheKey = `${resolvedName}:${resolvedColor}:${fillRule ?? 'nonzero'}`;

    const cached = PATH_CACHE.get(cacheKey);
    if (cached) {
        PATH_CACHE.delete(cacheKey);
        PATH_CACHE.set(cacheKey, cached);
        return cached;
    }

    const elements = definition.paths.map((d, idx) => (
        <Path
            key={`${resolvedName}-${idx}`}
            d={d}
            fill={resolvedColor}
            fillRule={fillRule}
            clipRule={fillRule}
        />
    ));

    if (PATH_CACHE.size >= MAX_PATH_CACHE_ENTRIES) {
        const oldestKey = PATH_CACHE.keys().next().value;
        if (oldestKey !== undefined) {
            PATH_CACHE.delete(oldestKey);
        }
    }
    PATH_CACHE.set(cacheKey, elements);
    return elements;
};

const areIconPropsEqual = (
    prev: AppSvgIconProps,
    next: AppSvgIconProps,
): boolean =>
    prev.name === next.name &&
    prev.color === next.color &&
    prev.size === next.size &&
    prev.style === next.style;

const AppSvgIcon: React.FC<AppSvgIconProps> = ({
    name,
    color = DEFAULT_ICON_COLOR,
    size = 20,
    style,
}) => {
    const resolvedName: AppIconName =
        name && name in ICON_DEFINITIONS ? name : 'about';
    const resolvedColor = color || DEFAULT_ICON_COLOR;
    const definition = ICON_DEFINITIONS[resolvedName];

    const scaledSize = useMemo(() => scale(size), [size]);
    const renderedPaths = useMemo(
        () => getCachedPaths(resolvedName, definition, resolvedColor),
        [resolvedName, definition, resolvedColor],
    );

    return (
        <Svg
            width={scaledSize}
            height={scaledSize}
            viewBox={SVG_VIEW_BOX}
            fill="none"
            style={style}
            accessible={false}
        >
            {renderedPaths}
        </Svg>
    );
};

export default memo(AppSvgIcon, areIconPropsEqual);