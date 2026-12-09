
import React from 'react';
import {
  Text,
  Pressable,
  useColorScheme,
  I18nManager,
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';

import useRTLStyles from './styles';
import { PrimaryButtonProps } from '@/navigation/types';
import { ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  loadingTitle,
  loading = false,
  disabled = false,
  onPress,
  buttonStyle,
  textStyle,
}) => {
  const { t, i18n } = useTranslation();

  const colorScheme = useColorScheme();
  const theme: ThemeType =
    colorScheme === 'dark' ? 'dark' : 'light';

  const isRTL = I18nManager.isRTL;

  const styles = useRTLStyles(isRTL, theme);

  const language = i18n.language?.split('-')[0] || 'hi';

  const getFontFamily = () => {
    switch (language) {
      case 'hi':
      case 'mr':
        return FontFamily.NotoSansDevanagariSemiBold;

      case 'ta':
        return FontFamily.NotoSansTamilSemiBold;

      case 'gu':
        return FontFamily.NotoSansGujaratiSemiBold;

      case 'en':
      default:
        return FontFamily.InterSemiBold;
    }
  };

  const isDisabled = disabled || loading;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.primaryButton,
        isDisabled && styles.disabledButton,
        pressed && !isDisabled && styles.pressedButton,
        buttonStyle,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
    >
      <LinearGradient
        colors={['#4B006E', '#850078', '#B51270']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        <Text
          style={[
            styles.buttonText,
            { fontFamily: getFontFamily() },
            textStyle,
          ]}
        >
          {loading
            ? loadingTitle || t('common.loading')
            : title}
        </Text>
      </LinearGradient>
    </Pressable>
  );
};

export default React.memo(PrimaryButton);
