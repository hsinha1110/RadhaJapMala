import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    AppState,
    FlatList,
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

const SUPPORTED_LANGUAGES = new Set<SupportedLanguage>([
    'hi',
    'en',
    'bn',
    'ta',
    'gu',
    'mr',
]);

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
    return SUPPORTED_LANGUAGES.has(base as SupportedLanguage)
        ? (base as SupportedLanguage)
        : 'hi';
};

interface DiaryEntry {
    id: string;
    dayNumber: string;
    dateLabel: string;
    note: string;
    createdAt: number;
}

const formatEntryDate = (date: Date, lang: SupportedLanguage) => ({
    dayNumber: String(date.getDate()),
    dateLabel: date.toLocaleDateString(LOCALE_MAP[lang], {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }),
});

const keyExtractor = (item: DiaryEntry) => item.id;

interface DiaryEntryRowProps {
    item: DiaryEntry;
    deleteLabel: string;
    styles: ReturnType<typeof useBhaktiDiaryStyles>;
    onDelete: (id: string) => void;
}

const DiaryEntryRow = memo<DiaryEntryRowProps>(
    ({ item, deleteLabel, styles, onDelete }) => {
        const handlePressDelete = useCallback(() => {
            onDelete(item.id);
        }, [onDelete, item.id]);

        return (
            <View style={styles.entryCard}>
                <View style={styles.dayBadge}>
                    <Text style={styles.dayBadgeText}>{item.dayNumber}</Text>
                </View>

                <View style={styles.entryBody}>
                    <View style={styles.entryHeaderRow}>
                        <Text style={styles.dateText}>{item.dateLabel}</Text>
                        <TouchableOpacity
                            onPress={handlePressDelete}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Text style={styles.deleteText}>{deleteLabel}</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.bodyText}>{item.note}</Text>
                </View>
            </View>
        );
    },
);

const BhaktiDiary: React.FC = () => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const scheme = useColorScheme();
    const theme: ThemeType = scheme === 'dark' ? 'dark' : 'light';
    const palette = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const [currentLang, setCurrentLang] = useState<SupportedLanguage>(() =>
        normalizeLanguage(i18n.resolvedLanguage || i18n.language),
    );

    useEffect(() => {
        const syncLanguage = (lng?: string) => {
            const next = normalizeLanguage(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setCurrentLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', syncLanguage);
        return () => {
            i18n.off('languageChanged', syncLanguage);
        };
    }, [i18n]);

    const styles = useBhaktiDiaryStyles(currentLang, palette);

    const strings = useMemo(() => {
        const tr = (key: string) => String(t(key, { lng: currentLang }));
        return {
            title: tr('bhaktiDiary.title'),
            noEntries: tr('bhaktiDiary.noEntries'),
            subtitle: tr('bhaktiDiary.subtitle'),
            deleteLabel: tr('common.delete'),
            cancelLabel: tr('common.cancel'),
            errorLabel: tr('common.error'),
            deleteConfirmTitle: tr('bhaktiDiary.deleteConfirmTitle'),
            deleteConfirmMessage: tr('bhaktiDiary.deleteConfirmMessage'),
        };
    }, [t, currentLang]);

    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [noteInput, setNoteInput] = useState('');
    const [isSaving, setIsSaving] = useState(false);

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
            await persistEntries([newEntry, ...entries]);
            setNoteInput('');
            setIsModalVisible(false);
        } catch {
            Alert.alert(strings.errorLabel, strings.errorLabel);
        } finally {
            setIsSaving(false);
        }
    }, [noteInput, isSaving, currentLang, entries, persistEntries, strings.errorLabel]);

    const handleDeleteEntry = useCallback(
        (id: string) => {
            Alert.alert(
                strings.deleteConfirmTitle,
                strings.deleteConfirmMessage,
                [
                    { text: strings.cancelLabel, style: 'cancel' },
                    {
                        text: strings.deleteLabel,
                        style: 'destructive',
                        onPress: () => {
                            setEntries(prev => {
                                const filtered = prev.filter(item => item.id !== id);
                                void AsyncStorage.setItem(
                                    DIARY_STORAGE_KEY,
                                    JSON.stringify(filtered),
                                );
                                return filtered;
                            });
                        },
                    },
                ],
            );
        },
        [
            strings.deleteConfirmTitle,
            strings.deleteConfirmMessage,
            strings.cancelLabel,
            strings.deleteLabel,
        ],
    );

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (route: string) => void }).navigate('HomeTab');
        }
    }, [navigation]);

    const handleOpenModal = useCallback(() => setIsModalVisible(true), []);
    const handleCloseModal = useCallback(() => setIsModalVisible(false), []);
    const handleSaveModal = useCallback(() => {
        void handleSaveNote();
    }, [handleSaveNote]);

    const renderItem = useCallback(
        ({ item }: { item: DiaryEntry }) => (
            <DiaryEntryRow
                item={item}
                deleteLabel={strings.deleteLabel}
                styles={styles}
                onDelete={handleDeleteEntry}
            />
        ),
        [strings.deleteLabel, styles, handleDeleteEntry],
    );

    const emptyComponent = useMemo(
        () => (
            <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>{strings.noEntries}</Text>
                <Text style={styles.bodyText}>{strings.subtitle}</Text>
            </View>
        ),
        [styles.emptyCard, styles.emptyTitle, styles.bodyText, strings.noEntries, strings.subtitle],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={strings.title}
                onBackPress={handleBackPress}
                gradientKey="home"
                theme={theme}
                language={currentLang}
            />

            <FlatList
                data={entries}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
                ListEmptyComponent={emptyComponent}
                contentContainerStyle={[
                    styles.scrollContent,
                    entries.length === 0 && styles.emptyScrollContent,
                ]}
                showsVerticalScrollIndicator={false}
                initialNumToRender={8}
                maxToRenderPerBatch={8}
                windowSize={5}
                removeClippedSubviews
            />

            <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleOpenModal}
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
                onClose={handleCloseModal}
                onSave={handleSaveModal}
            />
        </View>
    );
};

export default memo(BhaktiDiary);