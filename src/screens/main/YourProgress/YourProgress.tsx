
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AppState,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';

import useYourProgressStyles, {
  normalizeLanguage,
  resolveFont,
} from './styles';

import type { SupportedLanguage } from './styles';

import type {
  BarItem,
  HistoryMap,
  TabType,
} from '@/navigation/types';

import {
  PROGRESS_CALENDAR_KEYS,
  PROGRESS_LOCALE_MAP,
  PROGRESS_TABS,
  PROGRESS_WEEK_KEYS,
} from '@/constants/data';

import {
  BEADS_PER_MALA,
  loadSyncedProgress,
  normalizeSlots,
  parsePositiveInt,
  sumSlots,
  toDateKey,
} from '@/utils/progressStorage';

import {
  ProgressBarChart,
  ProgressMonthCalendar,
  ProgressStatGrid,
} from '@/components/ProgressWidgets/ProgressWidgets';

import type { ProgressStatItem } from '@/components/ProgressStatGrid/ProgressStatGridProps';

type NavigationProps = {
  canGoBack?: () => boolean;
  goBack?: () => void;
  navigate?: (screen: string) => void;
};

type YourProgressScreenProps = {
  navigation?: NavigationProps;
};

const YourProgressScreen = ({
  navigation,
}: YourProgressScreenProps) => {
  const { t, i18n } = useTranslation();

  /**
   * useTranslation automatically rerenders this screen
   * when the active language changes.
   */
  const currentLang: SupportedLanguage = normalizeLanguage(
    i18n.resolvedLanguage || i18n.language,
  );

  const styles = useYourProgressStyles(currentLang);

  const { regular: svgRegular, semiBold: svgSemiBold } = useMemo(
    () => resolveFont(currentLang),
    [currentLang],
  );

  const tr = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      return String(
        t(key, {
          ...params,
          lng: currentLang,
        }),
      );
    },
    [t, currentLang],
  );

  const [activeTab, setActiveTab] = useState<TabType>('daily');

  const [selectedDate, setSelectedDate] = useState<Date>(
    () => new Date(),
  );

  const [historyMap, setHistoryMap] = useState<HistoryMap>({});

  const [dailyGoal, setDailyGoal] = useState<number>(BEADS_PER_MALA);

  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  /**
   * Prevent state updates after the screen unmounts.
   */
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  /**
   * Load latest progress data.
   * Request ID prevents an older request from overwriting newer data.
   */
  const syncData = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const result = await loadSyncedProgress();

      if (
        !isMountedRef.current ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      setHistoryMap(result.historyMap);
      setDailyGoal(
        parsePositiveInt(result.dailyGoal) || BEADS_PER_MALA,
      );
    } catch (error) {
      if (__DEV__) {
        console.warn('Error loading progress data:', error);
      }
    }
  }, []);

  /**
   * Refresh whenever the screen becomes focused.
   */
  useFocusEffect(
    useCallback(() => {
      void syncData();

      return undefined;
    }, [syncData]),
  );

  /**
   * Refresh when the app returns to foreground.
   */
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      state => {
        if (state === 'active') {
          void syncData();
        }
      },
    );

    return () => subscription.remove();
  }, [syncData]);

  /**
   * Change selected date according to active tab.
   * Monthly navigation clamps the date to the last valid day
   * instead of overflowing into the following month.
   */
  const shiftDate = useCallback(
    (direction: -1 | 1) => {
      setSelectedDate(previousDate => {
        const year = previousDate.getFullYear();
        const month = previousDate.getMonth();
        const day = previousDate.getDate();

        if (activeTab === 'daily') {
          const nextDate = new Date(previousDate);
          nextDate.setDate(nextDate.getDate() + direction);
          return nextDate;
        }

        if (activeTab === 'weekly') {
          const nextDate = new Date(previousDate);
          nextDate.setDate(nextDate.getDate() + direction * 7);
          return nextDate;
        }

        const targetMonth = month + direction;
        const lastDayOfTargetMonth = new Date(
          year,
          targetMonth + 1,
          0,
        ).getDate();

        return new Date(
          year,
          targetMonth,
          Math.min(day, lastDayOfTargetMonth),
        );
      });
    },
    [activeTab],
  );

  const handleBackPress = useCallback(() => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack?.();
      return;
    }

    navigation?.navigate?.('Home');
  }, [navigation]);

  /**
   * Select a day from the monthly calendar.
   */
  const handleSelectDay = useCallback((day: number) => {
    setSelectedDate(previousDate => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth(),
        day,
      );
    });
  }, []);

  /**
   * Date heading.
   */
  const headerDateText = useMemo(() => {
    const locale = PROGRESS_LOCALE_MAP[currentLang] || 'hi-IN';

    return selectedDate.toLocaleDateString(
      locale,
      activeTab === 'monthly'
        ? {
          month: 'long',
          year: 'numeric',
        }
        : {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        },
    );
  }, [activeTab, selectedDate, currentLang]);

  const selectedDateKey = useMemo(
    () => toDateKey(selectedDate),
    [selectedDate],
  );

  /**
   * Daily statistics.
   */
  const dailyStats = useMemo(() => {
    const record = historyMap[selectedDateKey];

    const slots = normalizeSlots(record?.slots);

    const total = Math.max(
      parsePositiveInt(record?.count),
      sumSlots(slots),
    );

    const bars: BarItem[] = [
      {
        label: tr('progress.slots.morning'),
        value: slots.morning,
      },
      {
        label: tr('progress.slots.afternoon'),
        value: slots.afternoon,
      },
      {
        label: tr('progress.slots.evening'),
        value: slots.evening,
      },
      {
        label: tr('progress.slots.night'),
        value: slots.night,
      },
    ];

    return {
      total,
      malas: Math.floor(total / BEADS_PER_MALA),
      bars,
    };
  }, [historyMap, selectedDateKey, tr]);

  /**
   * Overall streak and best-day statistics.
   */
  const overallStats = useMemo(() => {
    let streak = 0;

    const cursor = new Date(selectedDate);

    while (
      parsePositiveInt(
        historyMap[toDateKey(cursor)]?.count,
      ) > 0
    ) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const bestDay = Object.values(historyMap).reduce(
      (maximum, item) => {
        return Math.max(
          maximum,
          parsePositiveInt(item?.count),
        );
      },
      0,
    );

    return {
      streak,
      bestDay,
    };
  }, [historyMap, selectedDate]);

  /**
   * Weekly statistics.
   * Week starts on Monday.
   */
  const weeklyStats = useMemo(() => {
    const dayOfWeek = selectedDate.getDay();

    const monday = new Date(selectedDate);

    monday.setDate(
      selectedDate.getDate() +
      (dayOfWeek === 0 ? -6 : 1 - dayOfWeek),
    );

    let bestBar: BarItem | undefined;
    const bars: BarItem[] = PROGRESS_WEEK_KEYS.map(
      (key, index) => {
        const date = new Date(monday);

        date.setDate(monday.getDate() + index);

        const value = parsePositiveInt(
          historyMap[toDateKey(date)]?.count,
        );

        const item: BarItem = {
          label: tr(`progress.weekdaysShort.${key}`),
          value,
        };

        if (!bestBar || value > bestBar.value) {
          bestBar = item;
        }

        return item;
      },
    );

    const total = bars.reduce(
      (sum, item) => sum + item.value,
      0,
    );

    const analysisText =
      total > 0 && bestBar
        ? tr('progress.weeklySummary', {
          total: total.toLocaleString(),
          day: bestBar.label,
          topCount: bestBar.value.toLocaleString(),
        })
        : tr('progress.weeklyEmpty');

    return {
      total,
      bars,
      analysisText,
    };
  }, [historyMap, selectedDate, tr]);

  /**
   * Monthly statistics and calendar cells.
   */
  const monthlyStats = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(
      year,
      month + 1,
      0,
    ).getDate();

    const cells: (number | null)[] = Array(firstDay).fill(null);

    const activeDaysSet = new Set<number>();

    const monthPrefix =
      `${year}-${String(month + 1).padStart(2, '0')}-`;

    let total = 0;
    let activeDays = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(day);

      const dateKey =
        `${monthPrefix}${String(day).padStart(2, '0')}`;

      const count = parsePositiveInt(
        historyMap[dateKey]?.count,
      );

      if (count > 0) {
        total += count;
        activeDays += 1;
        activeDaysSet.add(day);
      }
    }

    return {
      cells,
      activeDaysSet,
      total,
      avg:
        activeDays > 0
          ? Math.round(total / activeDays)
          : 0,
      daysInMonth,
      activeDays,
    };
  }, [historyMap, selectedDate]);

  /**
   * Calendar weekday labels.
   */
  const weekdayHeaders = useMemo(
    () =>
      PROGRESS_CALENDAR_KEYS.map(key =>
        tr(`progress.calendarDays.${key}`),
      ),
    [tr],
  );

  /**
   * Tabs.
   */
  const tabs = useMemo(
    () =>
      PROGRESS_TABS.map(key => ({
        key,
        label: tr(`progress.${key}`),
      })),
    [tr],
  );

  /**
   * Daily stat cards.
   */
  const dailyStatItems: ProgressStatItem[] = useMemo(
    () => [
      {
        icon: 'malas',
        value: dailyStats.malas.toLocaleString(),
        label: tr('progress.totalMalas'),
      },
      {
        icon: 'goal',
        value: dailyGoal.toLocaleString(),
        label: tr('progress.goal'),
      },
      {
        icon: 'streak',
        value: overallStats.streak,
        label: tr('progress.streakDays'),
      },
      {
        icon: 'bestDay',
        value: overallStats.bestDay.toLocaleString(),
        label: tr('progress.bestDay'),
      },
    ],
    [dailyStats, dailyGoal, overallStats, tr],
  );

  /**
   * Monthly stat cards.
   */
  const monthlyStatItems: ProgressStatItem[] = useMemo(
    () => [
      {
        icon: 'totalJap',
        value: monthlyStats.total.toLocaleString(),
        label: tr('progress.totalJap'),
      },
      {
        icon: 'dailyAvg',
        value: monthlyStats.avg.toLocaleString(),
        label: tr('progress.dailyAvg'),
      },
      {
        icon: 'totalDays',
        value: monthlyStats.daysInMonth,
        label: tr('progress.totalDays'),
      },
      {
        icon: 'activeDays',
        value: monthlyStats.activeDays,
        label: tr('progress.activeDays'),
      },
    ],
    [monthlyStats, tr],
  );

  /**
   * Main chart data.
   */
  const summary = useMemo(() => {
    if (activeTab === 'daily') {
      return {
        total: dailyStats.total,
        bars: dailyStats.bars,
      };
    }

    return {
      total: weeklyStats.total,
      bars: weeklyStats.bars,
    };
  }, [activeTab, dailyStats, weeklyStats]);

  return (
    <View style={styles.container}>
      <AppHeader
        variant="back"
        title={tr('progress.title')}
        gradientKey="settings"
        language={currentLang}
        onBackPress={handleBackPress}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Tabs */}
        <View style={styles.tabContainer}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{
                selected: activeTab === tab.key,
              }}
              style={[
                styles.tabPill,
                activeTab === tab.key &&
                styles.tabPillActive,
              ]}
              onPress={() => {
                setActiveTab(tab.key as TabType);
              }}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.tabText,
                  activeTab === tab.key &&
                  styles.tabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Date navigation */}
        <View style={styles.dateRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={tr('progress.previous')}
            style={styles.arrowBtn}
            onPress={() => shiftDate(-1)}
          >
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.dateText}>
            {headerDateText}
          </Text>

          <TouchableOpacity
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={tr('progress.next')}
            style={styles.arrowBtn}
            onPress={() => shiftDate(1)}
          >
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Daily and weekly views */}
        {activeTab !== 'monthly' ? (
          <>
            <View style={styles.mainCard}>
              <Text style={styles.totalCount}>
                {summary.total.toLocaleString()}
              </Text>

              <Text style={styles.totalSub}>
                {tr('progress.totalJap')}
              </Text>

              <ProgressBarChart
                data={summary.bars}
                styles={styles}
                svgRegular={svgRegular}
                svgSemiBold={svgSemiBold}
              />
            </View>

            {activeTab === 'daily' ? (
              <ProgressStatGrid
                styles={styles}
                items={dailyStatItems}
              />
            ) : (
              <View style={styles.analysisCard}>
                <Text style={styles.analysisTitle}>
                  {tr('progress.weeklyAnalysis')}
                </Text>

                <Text style={styles.analysisBody}>
                  {weeklyStats.analysisText}
                </Text>
              </View>
            )}
          </>
        ) : (
          <>
            <ProgressMonthCalendar
              weekdayHeaders={weekdayHeaders}
              cells={monthlyStats.cells}
              activeDaysSet={monthlyStats.activeDaysSet}
              selectedDay={selectedDate.getDate()}
              onSelectDay={handleSelectDay}
              styles={styles}
            />

            <ProgressStatGrid
              styles={styles}
              items={monthlyStatItems}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
};

YourProgressScreen.displayName = 'YourProgressScreen';

export default memo(YourProgressScreen);
