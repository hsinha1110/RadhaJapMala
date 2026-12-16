import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    useColorScheme,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import { Colors, ThemeType } from '@/styles/colors';
import useBhaktiDiaryStyles from '@/screens/main/BhaktiDiary/styles';
import DiaryEntryModal from '@/components/DiaryEntryModal/DiaryEntryModal';

const DIARY_STORAGE_KEY = '@radha_naam_jap_diary_entries_v1';

interface DiaryEntry {
    id: string;
    dayNumber: string;
    dateLabel: string;
    note: string;
    createdAt: number;
}

const formatEntryDate = (date: Date, lang: string) => {
    const dayNumber = String(date.getDate());
    const dateLabel = date.toLocaleDateString(lang || 'hi-IN', {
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
    const language = i18n.resolvedLanguage || i18n.language || 'hi';

    const styles = useBhaktiDiaryStyles(language, palette);

    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
    const [noteInput, setNoteInput] = useState<string>('');
    const [isSaving, setIsSaving] = useState<boolean>(false);

    const loadEntries = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(DIARY_STORAGE_KEY);
            if (!raw) {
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
            const { dayNumber, dateLabel } = formatEntryDate(now, language);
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
            Alert.alert(
                t('common.error', { defaultValue: 'Error' }),
                t('diary.saveError', { defaultValue: 'Could not save diary entry.' }),
            );
        } finally {
            setIsSaving(false);
        }
    }, [noteInput, isSaving, language, entries, persistEntries, t]);

    const handleDeleteEntry = useCallback(
        (id: string) => {
            const filtered = entries.filter(item => item.id !== id);
            void persistEntries(filtered);
        },
        [entries, persistEntries],
    );

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (route: string) => void }).navigate('HomeTab');
        }
    }, [navigation]);

    const headerTitle = useMemo(
        () =>
            t('diary.title', {
                defaultValue: 'भक्ति डायरी',
            }),
        [t],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={headerTitle}
                onBackPress={handleBackPress}
                gradientKey="home"
                theme={theme}
                language={language}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {entries.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyTitle}>
                            {t('diary.emptyTitle', {
                                defaultValue: 'अभी कोई डायरी प्रविष्टि नहीं है',
                            })}
                        </Text>
                        <Text style={styles.bodyText}>
                            {t('diary.emptyHint', {
                                defaultValue:
                                    'नीचे + बटन दबाकर आज का जप अनुभव या संकल्प लिखें।',
                            })}
                        </Text>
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
                                        <Text style={styles.deleteText}>
                                            {t('common.delete', { defaultValue: 'हटाएं' })}
                                        </Text>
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