import React, { memo, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { HomeScreenProps, QuickActionRoute } from '@/navigation/types';
import { ThemeType } from '@/styles/colors';
import AppHeader from '@/components/AppHeader/AppHeader';
import HomeQuickActionIcons from '@/components/HomeQuickActionIcons/HomeQuickActionIcons';
import SadhanaSummaryCard from '@/components/SadhanaSummaryCard/SadhanaSummaryCard';
import SankalpCard from '@/components/SankalpCard/SankalpCard';
import { BOTTOM_TAB_ROUTES, LOCALE_MAP, QUICK_ACTIONS, ROUTE_ALIAS_MAP } from '@/constants/data';
import useHomeStyles from './styles';


const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';

  const language = i18n.resolvedLanguage || i18n.language || 'hi';
  const styles = useHomeStyles(language, theme);

  // Replace these with Redux/AsyncStorage state when wired up
  const currentJapCount = 0;
  const targetJapCount = 108;
  const completedMalas = 0;
  const streakDays = 0;

  const todayDateAndDay = useMemo(() => {
    const baseLang = language.split('-')[0];
    const locale = LOCALE_MAP[baseLang] || 'en-IN';

    return new Date().toLocaleDateString(locale, {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, [language]);

  const navigateToRoute = useCallback(
    (rawRouteName: QuickActionRoute | string) => {
      const targetRoute = ROUTE_ALIAS_MAP[rawRouteName] ?? rawRouteName;
      const drawerNav = navigation as {
        navigate: (
          routeName: 'Home' | 'Settings',
          params?: { screen: string },
        ) => void;
      };

      if (targetRoute === 'JapCounter') {
        drawerNav.navigate('Home', { screen: 'JapCounter' });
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
      }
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
        title={t('home.headerTitle', { defaultValue: 'राधे राधे' })}
        subtitle={t('home.headerSubtitle', {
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
        <Text style={styles.dateText}>{todayDateAndDay}</Text>

        <SankalpCard
          label={t('home.todaySankalp', {
            defaultValue:
              language.split('-')[0] === 'en' ? "Today's Sankalp" : 'आज का संकल्प',
          })}
          targetText={t('home.sankalpTarget', {
            defaultValue:
              language.split('-')[0] === 'en'
                ? '{{count}} Times'
                : '{{count}} बार',
            count: targetJapCount,
          })}
          mantraTitle={t('home.radhaNaamJap', {
            defaultValue:
              language.split('-')[0] === 'en' ? 'Radha Naam Jap' : 'राधा नाम जप',
          })}
          currentCount={currentJapCount}
          targetCount={targetJapCount}
          theme={theme}
          onPress={handleOpenJapCounter}
        />

        <SadhanaSummaryCard
          title={t('home.sadhanaTitle', {
            defaultValue: "Today's Sadhana Glimpse",
          })}
          todayJapCount={currentJapCount}
          completedMalas={completedMalas}
          streakDays={streakDays}
          theme={theme}
        />
        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.quickActionCard,
                item.isFullWidth && styles.quickActionCardFull,
              ]}
              activeOpacity={0.82}
              onPress={() => handleQuickActionPress(item.routeName)}
            >
              <View
                style={[
                  styles.quickActionIconBox,
                  item.isFullWidth && styles.quickActionIconBoxFull,
                ]}
              >
                <HomeQuickActionIcons name={item.iconKey} size={40} />
              </View>
              <Text
                style={[
                  styles.quickActionLabel,
                  item.isFullWidth && styles.quickActionLabelFull,
                ]}
                numberOfLines={1}
              >
                {t(item.labelKey, { defaultValue: item.defaultLabel })}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default memo(HomeScreen);