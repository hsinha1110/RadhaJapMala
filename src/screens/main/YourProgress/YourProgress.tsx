import React, { useCallback, useEffect, useMemo, useState } from 'react';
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

const LOCALE_MAP: Record<SupportedLanguage, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
};

export default function YourProgressScreen({ navigation }: { navigation?: any }) {
  const { t, i18n } = useTranslation();
  const currentLang = normalizeLanguage(i18n.language);
  const styles = useYourProgressStyles(currentLang);
  const { regular: svgRegular, semiBold: svgSemiBold } = useMemo(
    () => resolveFont(currentLang),
    [currentLang],
  );

  const tr = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const raw = params
        ? String(t(key, { lng: currentLang, ...params }))
        : String(t(key, { lng: currentLang }));
      if (!params) return raw;
      return Object.entries(params).reduce(
        (acc, [k, v]) => acc.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v)),
        raw,
      );
    },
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
      console.warn('Error loading progress data:', err);
    }
  }, []);

  useFocusEffect(useCallback(() => { void syncData(); }, [syncData]));

  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') void syncData();
    });
    return () => sub.remove();
  }, [syncData]);

  const shiftDate = (dir: -1 | 1) => {
    setSelectedDate(prev => {
      const next = new Date(prev);
      if (activeTab === 'daily') next.setDate(next.getDate() + dir);
      else if (activeTab === 'weekly') next.setDate(next.getDate() + dir * 7);
      else next.setMonth(next.getMonth() + dir);
      return next;
    });
  };

  const headerDateText = useMemo(() => {
    const opts: Intl.DateTimeFormatOptions =
      activeTab === 'monthly'
        ? { month: 'long', year: 'numeric' }
        : { day: 'numeric', month: 'long', year: 'numeric' };
    return selectedDate.toLocaleDateString(LOCALE_MAP[currentLang], opts);
  }, [activeTab, selectedDate, currentLang]);

  const dailyStats = useMemo(() => {
    const rec = historyMap[toDateKey(selectedDate)];
    const slots = normalizeSlots(rec?.slots);
    const total = Math.max(parsePositiveInt(rec?.count), sumSlots(slots));
    const bars: BarItem[] = [
      { label: tr('progress.slots.morning'), value: slots.morning },
      { label: tr('progress.slots.afternoon'), value: slots.afternoon },
      { label: tr('progress.slots.evening'), value: slots.evening },
      { label: tr('progress.slots.night'), value: slots.night },
    ];
    return { total, malas: Math.floor(total / BEADS_PER_MALA), bars };
  }, [historyMap, selectedDate, tr]);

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
    const bars: BarItem[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(
      (k, idx) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + idx);
        const value = parsePositiveInt(historyMap[toDateKey(d)]?.count);
        const item = { label: tr(`progress.weekdaysShort.${k}`), value };
        if (!bestBar || value > bestBar.value) bestBar = item;
        return item;
      },
    );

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
    let total = 0;
    let activeDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(day);
      const count = parsePositiveInt(historyMap[toDateKey(new Date(y, m, day))]?.count);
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
    () => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map(k => tr(`progress.calendarDays.${k}`)),
    [tr],
  );

  return (
    <View style={styles.container}>
      <AppHeader
        key={currentLang}
        variant="back"
        title={tr('progress.title')}
        gradientKey="settings"
        language={currentLang}
        onBackPress={() => navigation?.goBack?.()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.tabContainer}>
          {(
            [
              { key: 'daily', label: tr('progress.daily') },
              { key: 'weekly', label: tr('progress.weekly') },
              { key: 'monthly', label: tr('progress.monthly') },
            ] as { key: TabType; label: string }[]
          ).map(tab => (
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

        {activeTab === 'daily' && (
          <View>
            <View style={styles.mainCard}>
              <Text style={styles.totalCount}>{dailyStats.total.toLocaleString()}</Text>
              <Text style={styles.totalSub}>{tr('progress.totalJap')}</Text>
              <ProgressBarChart
                data={dailyStats.bars}
                styles={styles}
                svgRegular={svgRegular}
                svgSemiBold={svgSemiBold}
              />
            </View>
            <ProgressStatGrid
              styles={styles}
              items={[
                { icon: 'malas', value: dailyStats.malas.toLocaleString(), label: tr('progress.totalMalas') },
                { icon: 'goal', value: dailyGoal.toLocaleString(), label: tr('progress.goal') },
                { icon: 'streak', value: overallStats.streak, label: tr('progress.streakDays') },
                { icon: 'bestDay', value: overallStats.bestDay.toLocaleString(), label: tr('progress.bestDay') },
              ]}
            />
          </View>
        )}

        {activeTab === 'weekly' && (
          <View>
            <View style={styles.mainCard}>
              <Text style={styles.totalCount}>{weeklyStats.total.toLocaleString()}</Text>
              <Text style={styles.totalSub}>{tr('progress.totalJap')}</Text>
              <ProgressBarChart
                data={weeklyStats.bars}
                styles={styles}
                svgRegular={svgRegular}
                svgSemiBold={svgSemiBold}
              />
            </View>
            <View style={styles.analysisCard}>
              <Text style={styles.analysisTitle}>{tr('progress.weeklyAnalysis')}</Text>
              <Text style={styles.analysisBody}>{weeklyStats.analysisText}</Text>
            </View>
          </View>
        )}

        {activeTab === 'monthly' && (
          <View>
            <ProgressMonthCalendar
              weekdayHeaders={weekdayHeaders}
              cells={monthlyStats.cells}
              activeDaysSet={monthlyStats.activeDaysSet}
              selectedDay={selectedDate.getDate()}
              onSelectDay={(day: any) =>
                setSelectedDate(prev => new Date(prev.getFullYear(), prev.getMonth(), day))
              }
              styles={styles}
            />
            <ProgressStatGrid
              styles={styles}
              items={[
                { icon: 'totalJap', value: monthlyStats.total.toLocaleString(), label: tr('progress.totalJap') },
                { icon: 'dailyAvg', value: monthlyStats.avg.toLocaleString(), label: tr('progress.dailyAvg') },
                { icon: 'totalDays', value: monthlyStats.daysInMonth, label: tr('progress.totalDays') },
                { icon: 'activeDays', value: monthlyStats.activeDays, label: tr('progress.activeDays') },
              ]}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}