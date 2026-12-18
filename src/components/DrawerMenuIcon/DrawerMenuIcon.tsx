import React, { memo, useMemo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { DrawerMenuIconProps } from '@/navigation/types';
import { Colors } from '@/styles/colors';
import { scale } from '@/styles/scaling';
import { DRAWER_ICON_PATHS } from '@/constants/data';

const SVG_VIEW_BOX = '0 0 24 24';
const DEFAULT_ICON_COLOR = Colors.light.purple;
const DEFAULT_ICON_SIZE = 21;
const EVEN_ODD_ICONS = new Set<string>(['settings', 'about']);

const DrawerMenuIcon: React.FC<DrawerMenuIconProps> = ({
    name,
    color = DEFAULT_ICON_COLOR,
    size = DEFAULT_ICON_SIZE,
}) => {
    const scaledSize = useMemo(() => scale(size), [size]);
    const keyName = String(name);
    const paths = DRAWER_ICON_PATHS[name] ?? DRAWER_ICON_PATHS.about;
    const fillRule = EVEN_ODD_ICONS.has(keyName) ? 'evenodd' : undefined;

    const renderedPaths = useMemo(
        () =>
            paths.map((d, idx) => (
                <Path
                    key={`${keyName}-${idx}`}
                    d={d}
                    fill={color}
                    fillRule={fillRule}
                    clipRule={fillRule}
                />
            )),
        [paths, keyName, color, fillRule],
    );

    return (
        <Svg
            width={scaledSize}
            height={scaledSize}
            viewBox={SVG_VIEW_BOX}
            fill="none"
            accessible={false}
        >
            {renderedPaths}
        </Svg>
    );
};

DrawerMenuIcon.displayName = 'DrawerMenuIcon';

export default memo(DrawerMenuIcon);