import React, { useEffect, useMemo, useState } from 'react';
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
import { moderateScale } from '@/styles/scaling';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

const resolveFontFamily = (baseLang: string) => {
  switch (baseLang) {
    case 'hi':
    case 'mr':
      return FontFamily.NotoSansDevanagariSemiBold;

    case 'ta':
      return FontFamily.NotoSansTamilSemiBold;

    case 'gu':
      return FontFamily.NotoSansGujaratiSemiBold;

    case 'bn':
      return FontFamily.NotoSansBengaliSemiBold;

    case 'en':
    default:
      return FontFamily.InterSemiBold;
  }
};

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

  const [activeLng, setActiveLng] = useState<string>(
    i18n.resolvedLanguage || i18n.language || 'hi',
  );

  useEffect(() => {
    const handleLanguageChanged = (lng?: string) => {
      setActiveLng(lng || i18n.resolvedLanguage || i18n.language || 'hi');
    };

    handleLanguageChanged();
    i18n.on('languageChanged', handleLanguageChanged);

    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, [i18n]);

  const baseLang = (activeLng || 'hi').split('-')[0].toLowerCase();
  const isIndic = INDIC_LANGUAGES.includes(baseLang);

  const languageTextStyle = useMemo(
    () => ({
      fontFamily: resolveFontFamily(baseLang),
      fontSize: moderateScale(isIndic ? 16 : 15.5),
      lineHeight: moderateScale(isIndic ? 23 : 21),
    }),
    [baseLang, isIndic],
  );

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
            textStyle,
            languageTextStyle,
          ]}
        >
          {loading
            ? loadingTitle || t('common.loading', { lng: activeLng })
            : title}
        </Text>
      </LinearGradient>
    </Pressable>
  );
};

export default React.memo(PrimaryButton);