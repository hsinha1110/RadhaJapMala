
import React, { memo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Easing,
  useColorScheme,
  I18nManager,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import {
  SplashNavigationProp,
  SplashProps,
} from '@/navigation/types';

import { ThemeType } from '@/styles/colors';
import useRTLStyles from './styles';

const SPLASH_DURATION = 4000;

export const ICONS = {
  logo: require('@/assets/icons/logo.png'),
};

const Splash: React.FC<SplashProps> = ({ onFinish }) => {
  const { t, i18n } = useTranslation();

  const colorScheme = useColorScheme();
  const theme: ThemeType =
    colorScheme === 'dark' ? 'dark' : 'light';

  const isRTL = I18nManager.isRTL;

  const language =
    i18n.resolvedLanguage || i18n.language || 'hi';

  const styles = useRTLStyles(isRTL, theme, language);

  const navigation = useNavigation<SplashNavigationProp>();

  // Horizontal loader animation value
  const translateX = useRef(new Animated.Value(-50)).current;

  // Loader Animation
  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: 160,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [translateX]);

  // Onboarding Navigation
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isMounted = true;

    const navigateNext = (
      target: 'MainStack' | 'Onboarding',
    ) => {
      if (!isMounted) {
        return;
      }

      if (onFinish) {
        onFinish();
        return;
      }

      navigation.replace(target);
    };

    const checkOnboarding = async () => {
      try {
        const onboardingCompleted =
          await AsyncStorage.getItem('ONBOARDING_COMPLETED');

        if (!isMounted) {
          return;
        }

        timer = setTimeout(() => {
          if (onboardingCompleted === 'true') {
            navigateNext('MainStack');
          } else {
            navigateNext('Onboarding');
          }
        }, SPLASH_DURATION);
      } catch (error) {
        console.log('Splash navigation error:', error);

        navigateNext('Onboarding');
      }
    };

    checkOnboarding();

    return () => {
      isMounted = false;

      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [navigation, onFinish]);

  return (
    <View style={styles.container}>
      {/* App Logo */}
      <Image
        source={ICONS.logo}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Horizontal Animated Loader */}
      <View style={styles.loaderTrack}>
        <Animated.View
          style={[
            styles.loaderBar,
            {
              transform: [{ translateX }],
            },
          ]}
        />
      </View>

      {/* App Title */}
      <Text style={styles.title}>
        {t('splash.title')}
      </Text>

      {/* App Subtitle */}
      <Text style={styles.subtitle}>
        {t('splash.subtitle')}
      </Text>
    </View>
  );
};

export default memo(Splash);
