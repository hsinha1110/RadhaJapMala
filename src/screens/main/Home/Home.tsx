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
import ExitDialog from '@/components/ExitDialog/ExitDialog';

type LocalizedMap = {
  hi: string;
  en: string;
  mr: string;
  gu: string;
  bn: string;
  ta: string;
};

const QUICK_ACTION_TRANSLATIONS: Record<string, LocalizedMap> = {
  japcounter: {
    hi: 'जप काउंटर',
    en: 'Jap Counter',
    mr: 'जप काउंटर',
    gu: 'જપ કાઉન્ટર',
    bn: 'জপ কাউন্টার',
    ta: 'ஜப கவுண்டர்',
  },
  jap: {
    hi: 'जप काउंटर',
    en: 'Jap Counter',
    mr: 'जप काउंटर',
    gu: 'જપ કાઉન્ટર',
    bn: 'জপ কাউন্টার',
    ta: 'ஜப கவுண்டர்',
  },
  malamode: {
    hi: 'माला मोड',
    en: 'Mala Mode',
    mr: 'माळ मोड',
    gu: 'માળા મોડ',
    bn: 'মালা মোড',
    ta: 'மாலை பயன்முறை',
  },
  mala: {
    hi: 'माला मोड',
    en: 'Mala Mode',
    mr: 'माळ मोड',
    gu: 'માળા મોડ',
    bn: 'মালা মোড',
    ta: 'மாலை பயன்முறை',
  },
  mantras: {
    hi: 'मंत्र',
    en: 'Mantras',
    mr: 'मंत्र',
    gu: 'મંત્ર',
    bn: 'মন্ত্র',
    ta: 'மந்திரங்கள்',
  },
  mantra: {
    hi: 'मंत्र',
    en: 'Mantras',
    mr: 'मंत्र',
    gu: 'મંત્ર',
    bn: 'মন্ত্র',
    ta: 'மந்திரங்கள்',
  },
  aartis: {
    hi: 'आरतियाँ',
    en: 'Aartis',
    mr: 'आरत्या',
    gu: 'આરતીઓ',
    bn: 'আরতি',
    ta: 'ஆரத்திகள்',
  },
  aarti: {
    hi: 'आरतियाँ',
    en: 'Aartis',
    mr: 'आरत्या',
    gu: 'આરતીઓ',
    bn: 'আরতি',
    ta: 'ஆரத்திகள்',
  },
  bhaktidiary: {
    hi: 'भक्ति डायरी',
    en: 'Bhakti Diary',
    mr: 'भक्ती डायरी',
    gu: 'ભક્તિ ડાયરી',
    bn: 'ভক্তি ডায়েরি',
    ta: 'பக்தி டைரி',
  },
  diary: {
    hi: 'भक्ति डायरी',
    en: 'Bhakti Diary',
    mr: 'भक्ती डायरी',
    gu: 'ભક્તિ ડાયરી',
    bn: 'ভক্তি ডায়েরি',
    ta: 'பக்தி டைரி',
  },
  settings: {
    hi: 'सेटिंग्स',
    en: 'Settings',
    mr: 'सेटिंग्ज',
    gu: 'સેટિંગ્સ',
    bn: 'সেটিংস',
    ta: 'அமைப்புகள்',
  },
};

const normalizeActionKey = (value?: string): string =>
  (value || '')
    .replace(/^(shortcuts|tabs|home|malaMode|japCounter)\./i, '')
    .replace(/[^a-zA-Z]/g, '')
    .toLowerCase();

const pickByLang = (baseLang: string, map: LocalizedMap): string => {
  switch (baseLang) {
    case 'en':
      return map.en;
    case 'mr':
      return map.mr;
    case 'gu':
      return map.gu;
    case 'bn':
      return map.bn;
    case 'ta':
      return map.ta;
    case 'hi':
    default:
      return map.hi;
  }
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
  const [exitVisible, setExitVisible] = useState(false);
  const [currentLang, setCurrentLang] = useState<string>(
    i18n.resolvedLanguage || i18n.language || 'hi',
  );
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setExitVisible(true);
        return true; // Default app exit rokein aur dialog dikhayein
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => {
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
  const baseLang = useMemo(
    () => (language || 'hi').split('-')[0].toLowerCase(),
    [language],
  );
  const styles = useHomeStyles(language, theme);

  const getText = useCallback(
    (key: string, map: LocalizedMap): string => {
      const fallback = pickByLang(baseLang, map);
      const translated = t(key, {
        lng: language,
        defaultValue: fallback,
      });

      if (!translated || translated === key) {
        return fallback;
      }

      if (
        baseLang !== 'hi' &&
        map.hi &&
        translated === map.hi &&
        fallback !== map.hi
      ) {
        return fallback;
      }

      return translated;
    },
    [t, language, baseLang],
  );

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

  const sankalpLabelText = getText('home.todaySankalp', {
    hi: 'आज का संकल्प',
    en: "Today's Sankalp",
    mr: 'आजचा संकल्प',
    gu: 'આજનો સંકલ્પ',
    bn: 'আজকের সংকল্প',
    ta: 'இன்றைய சங்கல்பம்',
  });

  const timesUnitText = getText('home.timesUnit', {
    hi: 'बार',
    en: 'Times',
    mr: 'वेळा',
    gu: 'વાર',
    bn: 'বার',
    ta: 'முறை',
  });

  const sankalpTargetLabel = `${targetJapCount} ${timesUnitText}`;

  const sankalpMantraTitle = getText('home.radhaNaamJap', {
    hi: 'राधा नाम जप',
    en: 'Radha Naam Jap',
    mr: 'राधा नाम जप',
    gu: 'રાધા નામ જપ',
    bn: 'রাধা নাম জপ',
    ta: 'ராதா நாம ஜெபம்',
  });

  const headerTitleText = getText('home.headerTitle', {
    hi: 'राधे राधे',
    en: 'Radha Naam Jap',
    mr: 'राधे राधे',
    gu: 'રાધે રાધે',
    bn: 'রাধে রাধে',
    ta: 'ராதே ராதே',
  });

  const headerSubtitleText = getText('home.headerSubtitle', {
    hi: 'राधा नाम जप काउंटर',
    en: 'Radha Naam Jap Counter',
    mr: 'राधा नाम जप काउंटर',
    gu: 'રાધા નામ જપ કાઉન્ટર',
    bn: 'রাধা নাম জপ কাউন্টার',
    ta: 'ராதா நாம ஜெப கவுண்டர்',
  });

  const sadhanaTitleText = getText('home.sadhanaTitle', {
    hi: 'आज की साधना झलक',
    en: "Today's Sadhana Glimpse",
    mr: 'आजची साधना झलक',
    gu: 'આજની સાધના ઝલક',
    bn: 'আজকের সাধনা ঝলক',
    ta: 'இன்றைய சாதனை சுருக்கம்',
  });

  const localizedActions = useMemo(() => {
    return QUICK_ACTIONS.map(item => {
      const actionItem = item as typeof item & {
        fallbackKey?: string;
        defaultEnLabel?: string;
        defaultMrLabel?: string;
        defaultGuLabel?: string;
        defaultBnLabel?: string;
        defaultTaLabel?: string;
      };

      const candidateKeys = [
        normalizeActionKey(item.labelKey),
        normalizeActionKey(actionItem.fallbackKey),
        normalizeActionKey(String(item.id)),
        normalizeActionKey(String(item.routeName)),
        normalizeActionKey(String(item.iconKey)),
      ];

      const matchedKey = candidateKeys.find(k => Boolean(QUICK_ACTION_TRANSLATIONS[k]));
      const mapped = matchedKey ? QUICK_ACTION_TRANSLATIONS[matchedKey] : undefined;

      const localizedMap: LocalizedMap = mapped ?? {
        hi: item.defaultLabel,
        en: actionItem.defaultEnLabel ?? item.defaultLabel,
        mr: actionItem.defaultMrLabel ?? item.defaultLabel,
        gu: actionItem.defaultGuLabel ?? item.defaultLabel,
        bn: actionItem.defaultBnLabel ?? item.defaultLabel,
        ta: actionItem.defaultTaLabel ?? item.defaultLabel,
      };

      const label = pickByLang(baseLang, localizedMap);

      return {
        ...item,
        resolvedLabel: label,
      };
    });
  }, [baseLang]);

  const navigateToRoute = useCallback(
    (rawRouteName: QuickActionRoute | string) => {
      const targetRoute = ROUTE_ALIAS_MAP[rawRouteName] ?? rawRouteName;
      const drawerNav = navigation as {
        navigate: (
          routeName: string,
          params?: { screen: string },
        ) => void;
      };

      if (targetRoute === 'Mantra' || targetRoute === 'MantrasTab') {
        drawerNav.navigate('Home', { screen: 'MantrasTab' });
        return;
      }

      if (
        targetRoute === 'Aartiyaan' ||
        targetRoute === 'Aarti' ||
        targetRoute === 'Aartis' ||
        targetRoute === 'AartisTab'
      ) {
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

      if (targetRoute === 'Settings' || targetRoute === 'Home') {
        drawerNav.navigate(targetRoute);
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


  const handleQuickActionPress = useCallback(
    (routeName: QuickActionRoute) => {
      navigateToRoute(routeName);
    },
    [navigateToRoute],
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title={headerTitleText}
        subtitle={headerSubtitleText}
        variant="home"
        gradientKey="home"
        showMenuIcon
        onMenuPress={handleOpenDrawer}
        streakCount={streakDays}
        showStreakBadge={true}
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
          label={sankalpLabelText}
          targetText={sankalpTargetLabel}
          mantraTitle={sankalpMantraTitle}
          currentCount={currentJapCount}
          targetCount={targetJapCount}
          theme={theme}
          onPress={handleOpenJapCounter}
        />

        <SadhanaSummaryCard
          title={sadhanaTitleText}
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
                key={`${item.id}-${baseLang}`}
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
        <ExitDialog
          visible={exitVisible}
          onCancel={handleCancelExit}
          onConfirmExit={handleConfirmExit}
        />
      </ScrollView>
    </View>
  );
};

export default memo(HomeScreen);