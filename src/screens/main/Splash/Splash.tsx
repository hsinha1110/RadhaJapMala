import React, { memo, useEffect, useRef, useState } from 'react';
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
const SUPPORTED_LANGS = ['hi', 'en', 'bn', 'gu', 'mr', 'ta'] as const;
type SupportedLang = (typeof SUPPORTED_LANGS)[number];

// Apni app mein jo key language save karne ke liye use hoti hai, usko yahan rakho
const LANGUAGE_STORAGE_KEY = 'APP_LANGUAGE';

export const ICONS = {
  logo: require('@/assets/icons/logo.png'),
};

const normalizeLanguage = (lang?: string | null): SupportedLang => {
  const base = (lang || 'hi').split('-')[0].toLowerCase();
  return (SUPPORTED_LANGS as readonly string[]).includes(base)
    ? (base as SupportedLang)
    : 'hi';
};

const Splash: React.FC<SplashProps> = ({ onFinish }) => {
  const { t, i18n } = useTranslation();

  const colorScheme = useColorScheme();
  const theme: ThemeType =
    colorScheme === 'dark' ? 'dark' : 'light';

  const isRTL = I18nManager.isRTL;

  const [activeLanguage, setActiveLanguage] = useState<string>(
    normalizeLanguage(i18n.resolvedLanguage || i18n.language),
  );

  useEffect(() => {
    const current = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
    setActiveLanguage(current);
  }, [i18n.language, i18n.resolvedLanguage]);

  const styles = useRTLStyles(isRTL, theme, activeLanguage);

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

  // Language sync + Onboarding Navigation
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

    const initSplash = async () => {
      try {
        const [savedLang, onboardingCompleted] = await Promise.all([
          AsyncStorage.getItem(LANGUAGE_STORAGE_KEY),
          AsyncStorage.getItem('ONBOARDING_COMPLETED'),
        ]);

        const resolvedLang = normalizeLanguage(
          savedLang || i18n.resolvedLanguage || i18n.language,
        );

        if (i18n.language !== resolvedLang) {
          await i18n.changeLanguage(resolvedLang);
        }

        if (!isMounted) {
          return;
        }

        setActiveLanguage(resolvedLang);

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

    initSplash();

    return () => {
      isMounted = false;

      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [i18n, navigation, onFinish]);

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