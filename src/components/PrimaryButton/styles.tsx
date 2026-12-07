import { StyleSheet } from 'react-native';
import { Colors, ThemeType } from '../../../src/styles/colors';
import { moderateScale } from '../../styles/scaling';

const useRTLStyles = (isRTL: boolean, theme: ThemeType) => {
  const palette = Colors[theme];

  return StyleSheet.create({
    footerContainer: {
      width: '100%',
      backgroundColor: palette.background,
    },
    primaryButton: {
      height: moderateScale(45),
      borderRadius: 14,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: isRTL ? 'row-reverse' : 'row',
    },
    pressedButton: {
      opacity: 0.88,
    },
    disabledButton: {
      opacity: 0.55,
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });
};

export default useRTLStyles;