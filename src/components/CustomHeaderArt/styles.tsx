
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

const useCurvedHeaderArtStyles = () => {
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
