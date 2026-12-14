import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';

const useRTLStyles = (
  isRTL: boolean,
  theme: ThemeType,
) => {
  const palette = Colors[theme] ?? Colors.light;

  return StyleSheet.create({
    footerContainer: {
      width: '100%',
      backgroundColor: palette.background,
    },

    primaryButton: {
      height: moderateScale(48),
      borderRadius: moderateScale(14),
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: palette.secondary,
      elevation: 4,
      shadowColor: palette.purple,
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.25,
      shadowRadius: 5,
    },

    gradient: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: isRTL ? 'row-reverse' : 'row',
      borderRadius: moderateScale(13),
    },

    pressedButton: {
      opacity: 0.88,
      transform: [{ scale: 0.99 }],
    },

    disabledButton: {
      opacity: 0.55,
    },

    buttonText: {
      color: palette.white,
      fontSize: moderateScale(16),
      fontWeight: '600',
      textAlign: 'center',
    },
  });
};

export default useRTLStyles;