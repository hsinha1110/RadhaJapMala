
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors } from '@/styles/colors';

const useAppStyles = () => {
  return useMemo(() => {
    const palette = Colors.light;

    return StyleSheet.create({
      container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: palette.white,
      },

      loaderColor: {
        color: palette.primary,
      },
    });
  }, []);
};

export default useAppStyles;
