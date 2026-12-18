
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
  SupportedLang,
} from '@/navigation/types';

import { ThemeType } from '@/styles/colors';
import useRTLStyles from './styles';

import {
  normalizeLanguage,
  ONBOARDING_KEY,
  SPLASH_MIN_DURATION,
} from '@/constants/data';

import { LANGUAGE_STORAGE_KEY } from '@/utils/languageStorage';
import { ICONS } from '@/assets/icons';

const Splash: React.FC<SplashProps> = ({ onFinish }) => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<SplashNavigationProp>();

  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
  const isRTL = I18nManager.isRTL;

  const [activeLanguage, setActiveLanguage] = useState<SupportedLang>(() =>
    normalizeLanguage(i18n.resolvedLanguage || i18n.language),
  );

  const styles = useRTLStyles(isRTL, theme, activeLanguage);

  const translateX = useRef(new Animated.Value(-50)).current;
  const hasNavigatedRef = useRef(false);

  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = (lng?: string) => {
      const nextLanguage = normalizeLanguage(
        lng || i18n.resolvedLanguage || i18n.language,
      );

      setActiveLanguage(previous =>
        previous === nextLanguage ? previous : nextLanguage,
      );
    };

    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  // Native-driven loader animation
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

  // Initialize language and onboarding
  useEffect(() => {
    let isMounted = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const startTime = Date.now();

    const navigateNext = (target: 'MainStack' | 'Onboarding') => {
      if (!isMounted || hasNavigatedRef.current) {
        return;
      }

      hasNavigatedRef.current = true;

      if (onFinish) {
        onFinish();
      } else {
        navigation.replace(target);
      }
    };

    const initializeSplash = async () => {
      let onboardingCompleted: string | null = null;

      try {
        const [savedLanguage, onboardingStatus] = await Promise.all([
          AsyncStorage.getItem(LANGUAGE_STORAGE_KEY),
          AsyncStorage.getItem(ONBOARDING_KEY),
        ]);

        onboardingCompleted = onboardingStatus;

        if (!isMounted) {
          return;
        }

        const resolvedLanguage = normalizeLanguage(
          savedLanguage || i18n.resolvedLanguage || i18n.language,
        );

        if (i18n.language !== resolvedLanguage) {
          await i18n.changeLanguage(resolvedLanguage);
        }

        if (!isMounted) {
          return;
        }

        setActiveLanguage(resolvedLanguage);
      } catch (error) {
        if (__DEV__) {
          console.warn('Splash initialization error:', error);
        }
      }

      if (!isMounted) {
        return;
      }

      const elapsed = Date.now() - startTime;
      const remainingDelay = Math.max(0, SPLASH_MIN_DURATION - elapsed);

      timer = setTimeout(() => {
        navigateNext(
          onboardingCompleted === 'true' ? 'MainStack' : 'Onboarding',
        );
      }, remainingDelay);
    };

    void initializeSplash();

    return () => {
      isMounted = false;

      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [i18n, navigation, onFinish]);

  const titleText = t('splash.title', { lng: activeLanguage });
  const subtitleText = t('splash.subtitle', { lng: activeLanguage });

  return (
    <View style={styles.container}>
      {ICONS?.logo ? (
        <Image
          source={ICONS.logo}
          style={styles.logo}
          resizeMode="contain"
          fadeDuration={0}
        />
      ) : null}

      <View style={styles.loaderTrack}>
        <Animated.View
          style={[
            styles.loaderBar,
            { transform: [{ translateX }] },
          ]}
        />
      </View>
      <Text style={styles.title}>{titleText}</Text>
      <Text style={styles.subtitle}>{subtitleText}</Text>
    </View>
  );
};

export default memo(Splash);
