import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { HomeScreenProps, QuickActionRoute } from '@/navigation/types';
import { ThemeType } from '@/styles/colors';
import AppHeader from '@/components/AppHeader/AppHeader';
import HomeQuickActionIcons from '@/components/HomeQuickActionIcons/HomeQuickActionIcons';
import SadhanaSummaryCard from '@/components/SadhanaSummaryCard/SadhanaSummaryCard';
import SankalpCard from '@/components/SankalpCard/SankalpCard';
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

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';

  const [currentLang, setCurrentLang] = useState<string>(
    i18n.resolvedLanguage || i18n.language || 'hi',
  );

  useEffect(() => {
    const syncLang = (lng?: string) => {
      setCurrentLang(lng || i18n.resolvedLanguage || i18n.language || 'hi');
    };

    syncLang();
    i18n.on('languageChanged', syncLang);

    return () => {
      i18n.off('languageChanged', syncLang);
    };
  }, [i18n]);

  const language = currentLang;
  const baseLang = language.split('-')[0].toLowerCase();
  const isEn = baseLang === 'en';
  const styles = useHomeStyles(language, theme);

  const [progress, setProgress] = useState<MalaProgressData>(
    DEFAULT_MALA_PROGRESS,
  );

  const syncProgress = useCallback(async () => {
    const stored = await loadMalaProgress();
    if (stored.updatedAt > 0) {
      setProgress(stored);
    }
  }, []);

  useEffect(() => {
    syncProgress();
    const unsubscribe = subscribeMalaProgress(next => {
      setProgress(next);
    });
    return unsubscribe;
  }, [syncProgress]);

  useFocusEffect(
    useCallback(() => {
      syncProgress();
    }, [syncProgress]),
  );

  const currentJapCount = progress.count;
  const targetJapCount = progress.targetCount > 0 ? progress.targetCount : 108;
  const completedMalas = progress.completedRounds;
  const streakDays =
    (progress as MalaProgressData & { streakDays?: number }).streakDays ??
    (progress.totalMalas > 0 || progress.count > 0 ? 1 : 0);

  const todayDateAndDay = useMemo(() => {
    const locale = LOCALE_MAP[baseLang] || 'en-IN';

    return new Date().toLocaleDateString(locale, {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, [baseLang]);

  const sankalpLabelText = useMemo(
    () =>
      t('home.todaySankalp', {
        lng: language,
        defaultValue: isEn ? "Today's Sankalp" : 'आज का संकल्प',
      }),
    [t, language, isEn],
  );

  const sankalpTargetLabel = useMemo(() => {
    const defaultUnit =
      baseLang === 'en'
        ? 'Times'
        : baseLang === 'gu'
          ? 'વાર'
          : 'बार';
    const unit = t('home.timesUnit', {
      lng: language,
      defaultValue: defaultUnit,
    });
    return t('home.sankalpTarget', {
      lng: language,
      count: targetJapCount,
      defaultValue: `${targetJapCount} ${unit}`,
    });
  }, [t, language, baseLang, targetJapCount]);

  const sankalpMantraTitle = useMemo(
    () =>
      t('home.radhaNaamJap', {
        lng: language,
        defaultValue: isEn ? 'Radha Naam Jap' : 'राधा नाम जप',
      }),
    [t, language, isEn],
  );

  const localizedActions = useMemo(() => {
    return QUICK_ACTIONS.map(item => {
      const actionItem = item as typeof item & {
        fallbackKey?: string;
        defaultEnLabel?: string;
      };
      const fallbackText = isEn
        ? (actionItem.defaultEnLabel ?? item.defaultLabel)
        : item.defaultLabel;

      const label = actionItem.fallbackKey
        ? t(item.labelKey, {
          lng: language,
          defaultValue: t(actionItem.fallbackKey, {
            lng: language,
            defaultValue: fallbackText,
          }),
        })
        : t(item.labelKey, {
          lng: language,
          defaultValue: fallbackText,
        });

      return {
        ...item,
        resolvedLabel: label,
      };
    });
  }, [t, isEn, language]);

  const navigateToRoute = useCallback(
    (rawRouteName: QuickActionRoute | string) => {
      const targetRoute = ROUTE_ALIAS_MAP[rawRouteName] ?? rawRouteName;
      const drawerNav = navigation as {
        navigate: (
          routeName: string,
          params?: { screen: string },
        ) => void;
      };

      if (targetRoute === 'JapCounter' || targetRoute === 'MalaMode') {
        drawerNav.navigate('Home', { screen: targetRoute });
        return;
      }

      if (BOTTOM_TAB_ROUTES.has(targetRoute)) {
        drawerNav.navigate('Home', { screen: targetRoute });
        return;
      }

      if (targetRoute === 'Settings') {
        drawerNav.navigate('Settings');
        return;
      }

      if (targetRoute === 'Home') {
        drawerNav.navigate('Home');
        return;
      }

      drawerNav.navigate(targetRoute);
    },
    [navigation],
  );

  const handleOpenJapCounter = useCallback(() => {
    navigateToRoute('JapCounter');
  }, [navigateToRoute]);

  const handleOpenDrawer = useCallback(() => {
    navigation.openDrawer();
  }, [navigation]);

  const handleOpenSettings = useCallback(() => {
    navigation.navigate('Settings');
  }, [navigation]);

  const handleQuickActionPress = useCallback(
    (routeName: QuickActionRoute) => {
      navigateToRoute(routeName);
    },
    [navigateToRoute],
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('home.headerTitle', {
          lng: language,
          defaultValue: isEn ? 'Radha Naam Jap' : 'राधे राधे',
        })}
        subtitle={t('home.headerSubtitle', {
          lng: language,
          defaultValue: 'Radha Naam Jap Counter',
        })}
        variant="home"
        gradientKey="home"
        showMenuIcon
        onMenuPress={handleOpenDrawer}
        onSettingsPress={handleOpenSettings}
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
          label={sankalpLabelText}
          targetText={sankalpTargetLabel}
          mantraTitle={sankalpMantraTitle}
          currentCount={currentJapCount}
          targetCount={targetJapCount}
          theme={theme}
          onPress={handleOpenJapCounter}
        />

        <SadhanaSummaryCard
          title={t('home.sadhanaTitle', {
            lng: language,
            defaultValue: isEn
              ? "Today's Sadhana Glimpse"
              : 'आज की साधना झलक',
          })}
          todayJapCount={currentJapCount}
          completedMalas={completedMalas}
          streakDays={streakDays}
          theme={theme}
        />

        <View style={styles.quickActionsGrid}>
          {localizedActions.map((item, index) => {
            const isBottomPair = index >= 3;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.quickActionCard,
                  isBottomPair && styles.quickActionCardBottomPair,
                ]}
                activeOpacity={0.82}
                onPress={() => handleQuickActionPress(item.routeName)}
              >
                <View style={styles.quickActionIconBox}>
                  <HomeQuickActionIcons
                    name={item.iconKey}
                    theme={theme}
                    size={34}
                  />
                </View>
                <Text style={styles.quickActionLabel} numberOfLines={1}>
                  {item.resolvedLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default memo(HomeScreen);