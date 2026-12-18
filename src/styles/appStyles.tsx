
import { useMemo } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

import { Colors } from '@/styles/colors';

const useAppStyles = () => {
  const colorScheme = useColorScheme();

  const theme = colorScheme === 'dark' ? 'dark' : 'light';

  return useMemo(() => {
    const palette = Colors[theme];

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
  }, [theme]);
};

export default useAppStyles;
