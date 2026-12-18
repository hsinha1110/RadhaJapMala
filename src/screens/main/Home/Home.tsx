import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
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

import { HomeScreenProps, HomeStyles, ProgressWithStreak, QuickActionRoute, QuickActionTileProps } from '@/navigation/types';
import { ThemeType } from '@/styles/colors';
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
  MalaProgressData,
  subscribeMalaProgress,
} from '@/utils/malaStorage';
import useHomeStyles from './styles';


const MANTRA_ROUTES = new Set(['Mantra', 'MantrasTab']);
const AARTI_ROUTES = new Set(['Aartiyaan', 'Aarti', 'Aartis', 'AartisTab']);

const QuickActionTile = memo<QuickActionTileProps>(
  ({ iconKey, label, routeName, isBottomPair, theme, styles, onPress }) => {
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
      >
        <View style={styles.quickActionIconBox}>
          <HomeQuickActionIcons name={iconKey as never} theme={theme} size={34} />
        </View>
        <Text style={styles.quickActionLabel} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  },
);

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
  const [exitVisible, setExitVisible] = useState(false);
  const [currentLang, setCurrentLang] = useState<string>(
    () => i18n.resolvedLanguage || i18n.language || 'hi',
  );
  const [progress, setProgress] = useState<MalaProgressData>(
    DEFAULT_MALA_PROGRESS,
  );

  // Sync language changes from i18n
  useEffect(() => {
    const syncLang = (lng?: string) => {
      const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
      setCurrentLang(prev => (prev === next ? prev : next));
    };

    i18n.on('languageChanged', syncLang);
    return () => {
      i18n.off('languageChanged', syncLang);
    };
  }, [i18n]);

  // Live progress subscription
  useEffect(() => {
    return subscribeMalaProgress(next => {
      setProgress(prev =>
        prev.updatedAt === next.updatedAt &&
          prev.count === next.count &&
          prev.completedRounds === next.completedRounds &&
          prev.targetCount === next.targetCount
          ? prev
          : next,
      );
    });
  }, []);

  // Hardware back handler + focus refresh
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      void loadMalaProgress().then(stored => {
        if (isActive && stored.updatedAt > 0) {
          setProgress(prev =>
            prev.updatedAt === stored.updatedAt && prev.count === stored.count
              ? prev
              : stored,
          );
        }
      });

      const onBackPress = () => {
        setExitVisible(true);
        return true;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => {
        isActive = false;
        subscription.remove();
      };
    }, []),
  );

  const handleCancelExit = useCallback(() => {
    setExitVisible(false);
  }, []);

  const handleConfirmExit = useCallback(() => {
    setExitVisible(false);
    BackHandler.exitApp();
  }, []);

  const baseLang = useMemo(
    () => (currentLang || 'hi').split('-')[0].toLowerCase(),
    [currentLang],
  );
  const styles = useHomeStyles(currentLang, theme);

  const currentJapCount = progress.count;
  const targetJapCount = progress.targetCount > 0 ? progress.targetCount : 108;
  const completedMalas = progress.completedRounds;
  const streakDays =
    (progress as ProgressWithStreak).streakDays ??
    (progress.totalMalas > 0 || progress.count > 0 ? 1 : 0);

  // All strings pulled directly from JSON translation file
  const labels = useMemo(
    () => ({
      headerTitle: t('home.headerTitle', { lng: currentLang }),
      headerSubtitle: t('home.headerSubtitle', { lng: currentLang }),
      sankalpLabel: t('home.todaySankalp', { lng: currentLang }),
      sankalpTarget: t('home.sankalpTarget', {
        lng: currentLang,
        count: targetJapCount,
      }),
      sankalpMantraTitle: t('home.radhaNaamJap', { lng: currentLang }),
      sadhanaTitle: t('home.sadhanaTitle', { lng: currentLang }),
    }),
    [t, currentLang, targetJapCount],
  );

  const todayDateAndDay = useMemo(() => {
    const locale = LOCALE_MAP[baseLang] || 'en-IN';
    return new Date().toLocaleDateString(locale, {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, [baseLang]);

  const localizedActions = useMemo(
    () =>
      QUICK_ACTIONS.map(item => ({
        id: item.id,
        iconKey: item.iconKey,
        routeName: item.routeName,
        resolvedLabel: t(item.labelKey, {
          lng: currentLang,
          defaultValue: item.defaultLabel,
        }),
      })),
    [t, currentLang],
  );

  const navigateToRoute = useCallback(
    (rawRouteName: QuickActionRoute | string) => {
      const targetRoute = ROUTE_ALIAS_MAP[rawRouteName] ?? rawRouteName;
      const drawerNav = navigation as {
        navigate: (routeName: string, params?: { screen: string }) => void;
      };

      if (MANTRA_ROUTES.has(targetRoute)) {
        drawerNav.navigate('Home', { screen: 'MantrasTab' });
        return;
      }

      if (AARTI_ROUTES.has(targetRoute)) {
        drawerNav.navigate('Home', { screen: 'AartisTab' });
        return;
      }

      if (
        targetRoute === 'JapCounter' ||
        targetRoute === 'MalaMode' ||
        BOTTOM_TAB_ROUTES.has(targetRoute)
      ) {
        drawerNav.navigate('Home', { screen: targetRoute });
        return;
      }

      drawerNav.navigate(targetRoute);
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
        nestedScrollEnabled
      >
        <Text style={styles.dateText} numberOfLines={1}>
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
              styles={styles}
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