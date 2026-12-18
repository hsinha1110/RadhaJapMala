
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  BackHandler,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import type {
  HomeScreenProps,
  HomeStyles,
  ProgressWithStreak,
  QuickActionRoute,
  QuickActionTileProps,
} from '@/navigation/types';

import type { ThemeType } from '@/styles/colors';

import AppHeader from '@/components/AppHeader/AppHeader';
import HomeQuickActionIcons from '@/components/HomeQuickActionIcons/HomeQuickActionIcons';
import SadhanaSummaryCard from '@/components/SadhanaSummaryCard/SadhanaSummaryCard';
import SankalpCard from '@/components/SankalpCard/SankalpCard';
import ExitDialog from '@/components/ExitDialog/ExitDialog';

import {
  BOTTOM_TAB_ROUTES,
  LOCALE_MAP,
  QUICK_ACTIONS,
  ROUTE_ALIAS_MAP,
} from '@/constants/data';

import {
  DEFAULT_MALA_PROGRESS,
  loadMalaProgress,
  subscribeMalaProgress,
} from '@/utils/malaStorage';

import type { MalaProgressData } from '@/utils/malaStorage';

import useHomeStyles from './styles';

const MANTRA_ROUTES = new Set([
  'Mantra',
  'MantrasTab',
]);

const AARTI_ROUTES = new Set([
  'Aartiyaan',
  'Aarti',
  'Aartis',
  'AartisTab',
]);

const DEFAULT_TARGET_COUNT = 108;

const areProgressEqual = (
  previous: MalaProgressData,
  next: MalaProgressData,
): boolean => {
  const previousWithStreak = previous as ProgressWithStreak;
  const nextWithStreak = next as ProgressWithStreak;

  return (
    previous.updatedAt === next.updatedAt &&
    previous.count === next.count &&
    previous.completedRounds === next.completedRounds &&
    previous.targetCount === next.targetCount &&
    previous.totalMalas === next.totalMalas &&
    previousWithStreak.streakDays === nextWithStreak.streakDays
  );
};

const QuickActionTile = memo<QuickActionTileProps>(
  ({
    iconKey,
    label,
    routeName,
    isBottomPair,
    theme,
    styles,
    onPress,
  }) => {
    const handlePress = useCallback(() => {
      onPress(routeName);
    }, [onPress, routeName]);

    return (
      <TouchableOpacity
        style={[
          styles.quickActionCard,
          isBottomPair && styles.quickActionCardBottomPair,
        ]}
        activeOpacity={0.82}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <View style={styles.quickActionIconBox}>
          <HomeQuickActionIcons
            name={iconKey as never}
            theme={theme}
            size={34}
          />
        </View>

        <Text
          style={styles.quickActionLabel}
          numberOfLines={1}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  },
);

QuickActionTile.displayName = 'QuickActionTile';

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { t, i18n } = useTranslation();

  const colorScheme = useColorScheme();

  const theme: ThemeType =
    colorScheme === 'dark' ? 'dark' : 'light';

  const [exitVisible, setExitVisible] = useState(false);

  const [currentLang, setCurrentLang] = useState(
    () => i18n.resolvedLanguage || i18n.language || 'hi',
  );

  const [progress, setProgress] = useState<MalaProgressData>(
    DEFAULT_MALA_PROGRESS,
  );

  const styles = useHomeStyles(currentLang, theme);

  // Language subscription
  useEffect(() => {
    const handleLanguageChange = (lng?: string) => {
      const nextLanguage =
        lng || i18n.resolvedLanguage || i18n.language || 'hi';

      setCurrentLang(previous =>
        previous === nextLanguage ? previous : nextLanguage,
      );
    };

    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  // Progress subscription
  useEffect(() => {
    const unsubscribe = subscribeMalaProgress(next => {
      setProgress(previous =>
        areProgressEqual(previous, next) ? previous : next,
      );
    });

    return unsubscribe;
  }, []);

  // Focus refresh + hardware back handler
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const refreshProgress = async () => {
        try {
          const stored = await loadMalaProgress();

          if (!isActive || stored.updatedAt <= 0) {
            return;
          }

          setProgress(previous =>
            areProgressEqual(previous, stored)
              ? previous
              : stored,
          );
        } catch (error) {
          if (__DEV__) {
            console.warn(
              'Home progress refresh failed:',
              error,
            );
          }
        }
      };

      void refreshProgress();

      const handleBackPress = () => {
        setExitVisible(true);
        return true;
      };

      const backSubscription = BackHandler.addEventListener(
        'hardwareBackPress',
        handleBackPress,
      );

      return () => {
        isActive = false;
        backSubscription.remove();
      };
    }, []),
  );

  // Exit handlers
  const handleCancelExit = useCallback(() => {
    setExitVisible(false);
  }, []);

  const handleConfirmExit = useCallback(() => {
    setExitVisible(false);
    BackHandler.exitApp();
  }, []);

  // Language
  const baseLang = currentLang
    .split(/[-_]/)[0]
    .toLowerCase();

  // Progress values
  const currentJapCount = progress.count;

  const targetJapCount =
    progress.targetCount > 0
      ? progress.targetCount
      : DEFAULT_TARGET_COUNT;

  const completedMalas = progress.completedRounds;

  const streakDays =
    (progress as ProgressWithStreak).streakDays ??
    (progress.totalMalas > 0 || progress.count > 0 ? 1 : 0);

  // Translated labels
  const labels = useMemo(
    () => ({
      headerTitle: t('home.headerTitle', {
        lng: currentLang,
      }),

      headerSubtitle: t('home.headerSubtitle', {
        lng: currentLang,
      }),

      sankalpLabel: t('home.todaySankalp', {
        lng: currentLang,
      }),

      sankalpTarget: t('home.sankalpTarget', {
        lng: currentLang,
        count: targetJapCount,
      }),

      sankalpMantraTitle: t('home.radhaNaamJap', {
        lng: currentLang,
      }),

      sadhanaTitle: t('home.sadhanaTitle', {
        lng: currentLang,
      }),
    }),
    [t, currentLang, targetJapCount],
  );

  // Date
  const todayDateAndDay = useMemo(() => {
    const locale = LOCALE_MAP[baseLang] || 'en-IN';

    return new Date().toLocaleDateString(locale, {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, [baseLang]);

  // Quick actions
  const localizedActions = useMemo(
    () =>
      QUICK_ACTIONS.map(item => ({
        id: item.id,
        iconKey: item.iconKey,
        routeName: item.routeName,
        resolvedLabel: String(
          t(item.labelKey, {
            lng: currentLang,
            defaultValue: item.defaultLabel,
          }),
        ),
      })),
    [t, currentLang],
  );

  // Navigation
  const navigateToRoute = useCallback(
    (rawRouteName: QuickActionRoute | string) => {
      const targetRoute =
        ROUTE_ALIAS_MAP[rawRouteName] ?? rawRouteName;

      if (MANTRA_ROUTES.has(targetRoute)) {
        navigation.navigate(
          'Home',
          { screen: 'MantrasTab' } as never,
        );
        return;
      }

      if (AARTI_ROUTES.has(targetRoute)) {
        navigation.navigate(
          'Home',
          { screen: 'AartisTab' } as never,
        );
        return;
      }

      if (
        targetRoute === 'JapCounter' ||
        targetRoute === 'MalaMode' ||
        BOTTOM_TAB_ROUTES.has(targetRoute)
      ) {
        navigation.navigate(
          'Home',
          { screen: targetRoute } as never,
        );
        return;
      }

      navigation.navigate(targetRoute as never);
    },
    [navigation],
  );

  const handleOpenJapCounter = useCallback(() => {
    navigateToRoute('JapCounter');
  }, [navigateToRoute]);

  const handleOpenStreak = useCallback(() => {
    navigateToRoute('DivyaBhaktiYatra');
  }, [navigateToRoute]);

  const handleOpenDrawer = useCallback(() => {
    navigation.openDrawer();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <AppHeader
        title={labels.headerTitle}
        subtitle={labels.headerSubtitle}
        variant="home"
        gradientKey="home"
        showMenuIcon
        onMenuPress={handleOpenDrawer}
        streakCount={streakDays}
        showStreakBadge
        onStreakPress={handleOpenStreak}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text
          style={styles.dateText}
          numberOfLines={1}
        >
          {todayDateAndDay}
        </Text>

        <SankalpCard
          label={labels.sankalpLabel}
          targetText={labels.sankalpTarget}
          mantraTitle={labels.sankalpMantraTitle}
          currentCount={currentJapCount}
          targetCount={targetJapCount}
          theme={theme}
          onPress={handleOpenJapCounter}
        />

        <SadhanaSummaryCard
          title={labels.sadhanaTitle}
          todayJapCount={currentJapCount}
          completedMalas={completedMalas}
          streakDays={streakDays}
          theme={theme}
        />

        <View style={styles.quickActionsGrid}>
          {localizedActions.map((item, index) => (
            <QuickActionTile
              key={item.id}
              iconKey={item.iconKey}
              label={item.resolvedLabel}
              routeName={item.routeName}
              isBottomPair={index >= 3}
              theme={theme}
              styles={styles as HomeStyles}
              onPress={navigateToRoute}
            />
          ))}
        </View>
      </ScrollView>

      <ExitDialog
        visible={exitVisible}
        onCancel={handleCancelExit}
        onConfirmExit={handleConfirmExit}
      />
    </View>
  );
};

export default memo(HomeScreen);
