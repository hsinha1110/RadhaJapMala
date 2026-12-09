
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';

const useRTLStyles = (
  isRTL: boolean,
  theme: ThemeType,
) => {
  const palette = Colors[theme];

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
      borderColor: '#E9B94F',
      elevation: 4,
      shadowColor: '#4B006E',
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
      color: '#FFFFFF',
      fontSize: moderateScale(16),
      fontWeight: '600',
      textAlign: 'center',
    },
  });
};

export default useRTLStyles;
