
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';

const MAX_CACHE_ENTRIES = 12;

type RTLStyles = ReturnType<typeof createStyles>;

const STYLE_CACHE = new Map<string, RTLStyles>();

const createStyles = (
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

const getCachedStyles = (
  isRTL: boolean,
  theme: ThemeType,
): RTLStyles => {
  const cacheKey = `${theme}:${isRTL ? 'rtl' : 'ltr'}`;

  const cached = STYLE_CACHE.get(cacheKey);

  if (cached) {
    STYLE_CACHE.delete(cacheKey);
    STYLE_CACHE.set(cacheKey, cached);
    return cached;
  }

  const created = createStyles(isRTL, theme);

  if (STYLE_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = STYLE_CACHE.keys().next().value;

    if (oldestKey !== undefined) {
      STYLE_CACHE.delete(oldestKey);
    }
  }

  STYLE_CACHE.set(cacheKey, created);

  return created;
};

const useRTLStyles = (
  isRTL: boolean,
  theme: ThemeType,
) => {
  return useMemo(
    () => getCachedStyles(isRTL, theme),
    [isRTL, theme],
  );
};

export default useRTLStyles;
