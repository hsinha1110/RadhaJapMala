import React, { memo } from 'react';
import Svg, { Path } from 'react-native-svg';
import { DrawerMenuIconProps } from '@/navigation/types';
import { Colors } from '@/styles/colors';
import { scale } from '@/styles/scaling';
import { DRAWER_ICON_PATHS } from '@/constants/data';


const DrawerMenuIcon: React.FC<DrawerMenuIconProps> = ({
    name,
    color = Colors.light.purple,
    size = 21,
}) => {
    const scaledSize = scale(size);
    const paths = DRAWER_ICON_PATHS[name] ?? DRAWER_ICON_PATHS.about;
    const usesEvenOdd = name === 'settings' || name === 'about';

    return (
        <Svg width={scaledSize} height={scaledSize} viewBox="0 0 24 24" fill="none">
            {paths.map((d, idx) => (
                <Path
                    key={idx}
                    d={d}
                    fill={color}
                    fillRule={usesEvenOdd ? 'evenodd' : undefined}
                    clipRule={usesEvenOdd ? 'evenodd' : undefined}
                />
            ))}
        </Svg>
    );
};

export default memo(DrawerMenuIcon);