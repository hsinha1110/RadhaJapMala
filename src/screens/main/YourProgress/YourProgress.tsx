import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import useYourProgressStyles, {
  normalizeLanguage,
  resolveFont,
  SupportedLanguage,
} from './styles';
import { BarItem, HistoryMap, TabType } from '@/navigation/types';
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
import { ProgressStatItem } from '@/components/ProgressStatGrid/ProgressStatGridProps';

const YourProgressScreen = ({ navigation }: { navigation?: any }) => {
  const { t, i18n } = useTranslation();

  const [currentLang, setCurrentLang] = useState<SupportedLanguage>(() =>
    normalizeLanguage(i18n.resolvedLanguage || i18n.language),
  );

  useEffect(() => {
    const syncLang = (lng?: string) => {
      const next = normalizeLanguage(lng || i18n.resolvedLanguage || i18n.language);
      setCurrentLang(prev => (prev === next ? prev : next));
    };
    i18n.on('languageChanged', syncLang);
    return () => i18n.off('languageChanged', syncLang);
  }, [i18n]);

  const styles = useYourProgressStyles(currentLang);
  const { regular: svgRegular, semiBold: svgSemiBold } = useMemo(
    () => resolveFont(currentLang),
    [currentLang],
  );

  const tr = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      String(t(key, { lng: currentLang, ...params })),
    [t, currentLang],
  );

  const [activeTab, setActiveTab] = useState<TabType>('daily');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [historyMap, setHistoryMap] = useState<HistoryMap>({});
  const [dailyGoal, setDailyGoal] = useState<number>(BEADS_PER_MALA);

  const syncData = useCallback(async () => {
    try {
      const res = await loadSyncedProgress();
      setHistoryMap(res.historyMap);
      setDailyGoal(res.dailyGoal);
    } catch (err) {
      if (__DEV__) console.warn('Error loading progress data:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void syncData();
    }, [syncData]),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') void syncData();
    });
    return () => sub.remove();
  }, [syncData]);

  const shiftDate = useCallback(
    (dir: -1 | 1) => {
      setSelectedDate(prev => {
        const next = new Date(prev);
        if (activeTab === 'daily') next.setDate(next.getDate() + dir);
        else if (activeTab === 'weekly') next.setDate(next.getDate() + dir * 7);
        else next.setMonth(next.getMonth() + dir);
        return next;
      });
    },
    [activeTab],
  );

  const handleBackPress = useCallback(() => {
    if (navigation?.canGoBack?.()) navigation.goBack();
    else navigation?.navigate?.('Home');
  }, [navigation]);

  const handleSelectDay = useCallback((day: number) => {
    setSelectedDate(prev => new Date(prev.getFullYear(), prev.getMonth(), day));
  }, []);

  const headerDateText = useMemo(
    () =>
      selectedDate.toLocaleDateString(
        PROGRESS_LOCALE_MAP[currentLang] ?? 'hi-IN',
        activeTab === 'monthly'
          ? { month: 'long', year: 'numeric' }
          : { day: 'numeric', month: 'long', year: 'numeric' },
      ),
    [activeTab, selectedDate, currentLang],
  );

  const selectedDateKey = useMemo(() => toDateKey(selectedDate), [selectedDate]);

  const dailyStats = useMemo(() => {
    const rec = historyMap[selectedDateKey];
    const slots = normalizeSlots(rec?.slots);
    const total = Math.max(parsePositiveInt(rec?.count), sumSlots(slots));
    const bars: BarItem[] = [
      { label: tr('progress.slots.morning'), value: slots.morning },
      { label: tr('progress.slots.afternoon'), value: slots.afternoon },
      { label: tr('progress.slots.evening'), value: slots.evening },
      { label: tr('progress.slots.night'), value: slots.night },
    ];
    return { total, malas: Math.floor(total / BEADS_PER_MALA), bars };
  }, [historyMap, selectedDateKey, tr]);

  const overallStats = useMemo(() => {
    let streak = 0;
    const cursor = new Date(selectedDate);
    while ((historyMap[toDateKey(cursor)]?.count || 0) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    const bestDay = Object.values(historyMap).reduce(
      (max, item) => Math.max(max, parsePositiveInt(item?.count)),
      0,
    );
    return { streak, bestDay };
  }, [historyMap, selectedDate]);

  const weeklyStats = useMemo(() => {
    const dow = selectedDate.getDay();
    const monday = new Date(selectedDate);
    monday.setDate(selectedDate.getDate() + (dow === 0 ? -6 : 1 - dow));

    let bestBar: BarItem | null = null;
    const bars: BarItem[] = PROGRESS_WEEK_KEYS.map((k, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const value = parsePositiveInt(historyMap[toDateKey(d)]?.count);
      const item = { label: tr(`progress.weekdaysShort.${k}`), value };
      if (!bestBar || value > bestBar.value) bestBar = item;
      return item;
    });

    const total = bars.reduce((s, b) => s + b.value, 0);
    const analysisText =
      total > 0 && bestBar
        ? tr('progress.weeklySummary', {
          total: total.toLocaleString(),
          day: (bestBar as BarItem).label,
          topCount: (bestBar as BarItem).value.toLocaleString(),
        })
        : tr('progress.weeklyEmpty');

    return { total, bars, analysisText };
  }, [historyMap, selectedDate, tr]);

  const monthlyStats = useMemo(() => {
    const y = selectedDate.getFullYear();
    const m = selectedDate.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells: (number | null)[] = Array(firstDay).fill(null);
    const activeDaysSet = new Set<number>();
    const monthPrefix = `${y}-${String(m + 1).padStart(2, '0')}-`;
    let total = 0;
    let activeDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(day);
      const count = parsePositiveInt(
        historyMap[`${monthPrefix}${String(day).padStart(2, '0')}`]?.count,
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
      avg: activeDays > 0 ? Math.round(total / activeDays) : 0,
      daysInMonth,
      activeDays,
    };
  }, [historyMap, selectedDate]);

  const weekdayHeaders = useMemo(
    () => PROGRESS_CALENDAR_KEYS.map(k => tr(`progress.calendarDays.${k}`)),
    [tr],
  );

  const tabs = useMemo(
    () => PROGRESS_TABS.map(key => ({ key, label: tr(`progress.${key}`) })),
    [tr],
  );

  const dailyStatItems: ProgressStatItem[] = [
    { icon: 'malas', value: dailyStats.malas.toLocaleString(), label: tr('progress.totalMalas') },
    { icon: 'goal', value: dailyGoal.toLocaleString(), label: tr('progress.goal') },
    { icon: 'streak', value: overallStats.streak, label: tr('progress.streakDays') },
    { icon: 'bestDay', value: overallStats.bestDay.toLocaleString(), label: tr('progress.bestDay') },
  ];

  const monthlyStatItems: ProgressStatItem[] = [
    { icon: 'totalJap', value: monthlyStats.total.toLocaleString(), label: tr('progress.totalJap') },
    { icon: 'dailyAvg', value: monthlyStats.avg.toLocaleString(), label: tr('progress.dailyAvg') },
    { icon: 'totalDays', value: monthlyStats.daysInMonth, label: tr('progress.totalDays') },
    { icon: 'activeDays', value: monthlyStats.activeDays, label: tr('progress.activeDays') },
  ];

  const summary =
    activeTab === 'daily'
      ? { total: dailyStats.total, bars: dailyStats.bars }
      : { total: weeklyStats.total, bars: weeklyStats.bars };

  return (
    <View style={styles.container}>
      <AppHeader
        variant="back"
        title={tr('progress.title')}
        gradientKey="settings"
        language={currentLang}
        onBackPress={handleBackPress}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.tabContainer}>
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabPill, activeTab === tab.key && styles.tabPillActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                numberOfLines={1}
                style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.dateRow}>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => shiftDate(-1)}>
            <Text style={styles.arrowText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.dateText}>{headerDateText}</Text>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => shiftDate(1)}>
            <Text style={styles.arrowText}>›</Text>
          </TouchableOpacity>
        </View>

        {activeTab !== 'monthly' ? (
          <>
            <View style={styles.mainCard}>
              <Text style={styles.totalCount}>{summary.total.toLocaleString()}</Text>
              <Text style={styles.totalSub}>{tr('progress.totalJap')}</Text>
              <ProgressBarChart
                data={summary.bars}
                styles={styles}
                svgRegular={svgRegular}
                svgSemiBold={svgSemiBold}
              />
            </View>
            {activeTab === 'daily' ? (
              <ProgressStatGrid styles={styles} items={dailyStatItems} />
            ) : (
              <View style={styles.analysisCard}>
                <Text style={styles.analysisTitle}>{tr('progress.weeklyAnalysis')}</Text>
                <Text style={styles.analysisBody}>{weeklyStats.analysisText}</Text>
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
            <ProgressStatGrid styles={styles} items={monthlyStatItems} />
          </>
        )}
      </ScrollView>
    </View>
  );
};

YourProgressScreen.displayName = 'YourProgressScreen';

export default memo(YourProgressScreen);