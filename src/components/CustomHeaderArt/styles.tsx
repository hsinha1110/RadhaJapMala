import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import type { HeaderLangCode } from './CustomHeaderArt';

const useCurvedHeaderArtStyles = (_language: HeaderLangCode = 'hi') => {
    return useMemo(
        () =>
            StyleSheet.create({
                svg: {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                },
            }),
        [],
    );
};

export default useCurvedHeaderArtStyles;