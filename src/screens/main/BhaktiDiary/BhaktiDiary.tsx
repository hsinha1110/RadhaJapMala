import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    AppState,
    ScrollView,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import { Colors, ThemeType } from '@/styles/colors';
import useBhaktiDiaryStyles from '@/screens/main/BhaktiDiary/styles';
import DiaryEntryModal from '@/components/DiaryEntryModal/DiaryEntryModal';

const DIARY_STORAGE_KEY = '@radha_naam_jap_diary_entries_v1';

export type SupportedLanguage = 'hi' | 'en' | 'bn' | 'ta' | 'gu' | 'mr';

const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
    'hi',
    'en',
    'bn',
    'ta',
    'gu',
    'mr',
];

const LOCALE_MAP: Record<SupportedLanguage, string> = {
    hi: 'hi-IN',
    en: 'en-IN',
    bn: 'bn-IN',
    ta: 'ta-IN',
    gu: 'gu-IN',
    mr: 'mr-IN',
};

const normalizeLanguage = (lang?: string): SupportedLanguage => {
    const base = (lang || 'hi').toLowerCase().split(/[-_]/)[0];
    if (SUPPORTED_LANGUAGES.includes(base as SupportedLanguage)) {
        return base as SupportedLanguage;
    }
    return 'hi';
};

interface DiaryEntry {
    id: string;
    dayNumber: string;
    dateLabel: string;
    note: string;
    createdAt: number;
}

const formatEntryDate = (date: Date, lang: SupportedLanguage) => {
    const dayNumber = String(date.getDate());
    const dateLabel = date.toLocaleDateString(LOCALE_MAP[lang], {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    return { dayNumber, dateLabel };
};

const BhaktiDiary: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const scheme = useColorScheme();
    const theme: ThemeType = scheme === 'dark' ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;

    const currentLang = useMemo(
        () => normalizeLanguage(i18n.resolvedLanguage || i18n.language),
        [i18n.resolvedLanguage, i18n.language],
    );

    const styles = useBhaktiDiaryStyles(currentLang, palette);

    const tr = useCallback(
        (key: string): string => String(t(key, { lng: currentLang })),
        [t, currentLang],
    );

    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
    const [noteInput, setNoteInput] = useState<string>('');
    const [isSaving, setIsSaving] = useState<boolean>(false);

    const loadEntries = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(DIARY_STORAGE_KEY);
            if (!raw) {
                setEntries([]);
                return;
            }
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                setEntries(parsed);
            }
        } catch {
            // Keep current list on read failure
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            void loadEntries();
        }, [loadEntries]),
    );

    useEffect(() => {
        void loadEntries();
        const subscription = AppState.addEventListener('change', nextState => {
            if (nextState === 'active') {
                void loadEntries();
            }
        });
        return () => {
            subscription.remove();
        };
    }, [loadEntries]);

    const persistEntries = useCallback(async (nextList: DiaryEntry[]) => {
        setEntries(nextList);
        await AsyncStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(nextList));
    }, []);

    const handleSaveNote = useCallback(async () => {
        const trimmed = noteInput.trim();
        if (!trimmed || isSaving) {
            return;
        }
        setIsSaving(true);
        try {
            const now = new Date();
            const { dayNumber, dateLabel } = formatEntryDate(now, currentLang);
            const newEntry: DiaryEntry = {
                id: `${now.getTime()}`,
                dayNumber,
                dateLabel,
                note: trimmed,
                createdAt: now.getTime(),
            };
            const updated = [newEntry, ...entries];
            await persistEntries(updated);
            setNoteInput('');
            setIsModalVisible(false);
        } catch {
            Alert.alert(tr('common.error'), tr('common.error'));
        } finally {
            setIsSaving(false);
        }
    }, [noteInput, isSaving, currentLang, entries, persistEntries, tr]);

    const handleDeleteEntry = useCallback(
        (id: string) => {
            Alert.alert(
                tr('bhaktiDiary.deleteConfirmTitle'),
                tr('bhaktiDiary.deleteConfirmMessage'),
                [
                    {
                        text: tr('common.cancel'),
                        style: 'cancel',
                    },
                    {
                        text: tr('common.delete'),
                        style: 'destructive',
                        onPress: () => {
                            const filtered = entries.filter(item => item.id !== id);
                            void persistEntries(filtered);
                        },
                    },
                ],
            );
        },
        [entries, persistEntries, tr],
    );

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (route: string) => void }).navigate('HomeTab');
        }
    }, [navigation]);

    const headerTitle = useMemo(() => tr('bhaktiDiary.title'), [tr]);

    return (
        <View style={styles.container}>
            <AppHeader
                key={currentLang}
                variant="back"
                title={headerTitle}
                onBackPress={handleBackPress}
                gradientKey="home"
                theme={theme}
                language={currentLang}
            />

            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    entries.length === 0 && styles.emptyScrollContent,
                ]}
                showsVerticalScrollIndicator={false}
            >
                {entries.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyTitle}>{tr('bhaktiDiary.noEntries')}</Text>
                        <Text style={styles.bodyText}>{tr('bhaktiDiary.subtitle')}</Text>
                    </View>
                ) : (
                    entries.map(item => (
                        <View key={item.id} style={styles.entryCard}>
                            <View style={styles.dayBadge}>
                                <Text style={styles.dayBadgeText}>{item.dayNumber}</Text>
                            </View>

                            <View style={styles.entryBody}>
                                <View style={styles.entryHeaderRow}>
                                    <Text style={styles.dateText}>{item.dateLabel}</Text>
                                    <TouchableOpacity
                                        onPress={() => handleDeleteEntry(item.id)}
                                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                    >
                                        <Text style={styles.deleteText}>{tr('common.delete')}</Text>
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.bodyText}>{item.note}</Text>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setIsModalVisible(true)}
                style={styles.fab}
                accessibilityRole="button"
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>

            <DiaryEntryModal
                visible={isModalVisible}
                noteInput={noteInput}
                isSaving={isSaving}
                palette={palette}
                styles={styles}
                language={currentLang}
                onChangeNote={setNoteInput}
                onClose={() => setIsModalVisible(false)}
                onSave={() => {
                    void handleSaveNote();
                }}
            />
        </View>
    );
};

export default memo(BhaktiDiary);