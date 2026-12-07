
import React, { useEffect } from 'react';

import {
  View,
  Text,
  useColorScheme,
  I18nManager,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {SplashNavigationProp, SplashProps } from '@/navigation/types';
import { ThemeType } from '@/styles/colors';
import useRTLStyles from './styles';

const SPLASH_DURATION = 4000;

const Splash: React.FC<SplashProps> = ({ onFinish }) => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const theme: ThemeType =
    colorScheme === 'dark' ? 'dark' : 'light';
  const isRTL = I18nManager.isRTL;
  const language =
    i18n.resolvedLanguage || i18n.language || 'hi';
  const styles = useRTLStyles(
    isRTL,
    theme,
    language,
  );
  const navigation = useNavigation<SplashNavigationProp>();

useEffect(() => {
  const checkOnboarding = async () => {
    try {
      const onboardingCompleted =
        await AsyncStorage.getItem('ONBOARDING_COMPLETED');
      const timer = setTimeout(() => {
        if (onboardingCompleted === 'true') {
          navigation.replace('Home');
        } else {
          navigation.replace('Onboarding');
        }
      }, SPLASH_DURATION);
      return () => clearTimeout(timer);
    } catch (error) {
      console.log('Splash navigation error:', error);
      navigation.replace('Onboarding');
    }
  };

  let cleanup: (() => void) | undefined;
  checkOnboarding().then(clear => {
    cleanup = clear;
  });

  return () => cleanup?.();
}, [navigation]);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {t('splash.title')}
      </Text>
      <Text style={styles.subtitle}>
        {t('splash.subtitle')}
      </Text>
    </View>
  );
};

export default Splash;
