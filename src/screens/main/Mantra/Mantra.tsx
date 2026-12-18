import React, {
    memo,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    FlatList,
    Text,
    TouchableOpacity,
    View,
    useColorScheme,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import AppHeader from '@/components/AppHeader/AppHeader';
import { AppColors, Colors, ThemeType } from '@/styles/colors';
import useMantraStyles from '@/screens/main/Mantra/styles';
import {
    DEFAULT_MANTRAS,
    MantraItem,
    getActiveMantra,
    getLocalizedMantraFullLine,
    getLocalizedMantraName,
    getSavedMantras,
    setActiveMantra,
} from '@/utils/mantraStorage';
import { MantraRowProps, normalizeLang } from '@/navigation/types';

type MantraScreenProps = {
    lang?: string;
};

const MantraRow = memo<MantraRowProps>(
    ({
        item,
        isActive,
        isDisabled,
        language,
        fallbackBadgeColor,
        activeLabel,
        selectLabel,
        styles,
        onSelect,
    }) => {
        const displayName = getLocalizedMantraName(item, language);
        const displaySub = item.fullLine
            ? getLocalizedMantraFullLine(item, language)
            : '';

        const handlePress = useCallback(() => {
            onSelect(item);
        }, [onSelect, item]);

        return (
            <TouchableOpacity
                style={[styles.mantraCard, isActive && styles.mantraCardActive]}
                activeOpacity={0.8}
                disabled={isDisabled}
                onPress={handlePress}
            >
                <View style={styles.mantraLeft}>
                    <View
                        style={[
                            styles.badgeCircle,
                            {
                                backgroundColor: item.themeColor || fallbackBadgeColor,
                            },
                        ]}
                    >
                        <Text style={styles.badgeOm} allowFontScaling={false}>
                            ॐ
                        </Text>
                    </View>
                    <View style={styles.mantraTextWrap}>
                        <Text style={styles.mantraName} allowFontScaling={false}>
                            {displayName}
                        </Text>
                        {!!displaySub && (
                            <Text
                                style={styles.mantraSub}
                                numberOfLines={1}
                                allowFontScaling={false}
                            >
                                {displaySub}
                            </Text>
                        )}
                    </View>
                </View>

                <Text style={styles.selectPill} allowFontScaling={false}>
                    {isActive ? activeLabel : selectLabel}
                </Text>
            </TouchableOpacity>
        );
    },
);

MantraRow.displayName = 'MantraRow';

const keyExtractor = (item: MantraItem) => item.id;

const Mantra: React.FC<MantraScreenProps> = ({ lang }) => {
    const { t, i18n } = useTranslation();
    const navigation = useNavigation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';

    const palette: AppColors = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

    const [currentLang, setCurrentLang] = useState<string>(() =>
        normalizeLang(lang || i18n.resolvedLanguage || i18n.language),
    );
    const activeLang = normalizeLang(
        lang || currentLang || i18n.resolvedLanguage || i18n.language,
    );
    const langRef = useRef(activeLang);
    langRef.current = activeLang;

    useEffect(() => {
        const syncLang = (lng?: string) => {
            const next = normalizeLang(
                lang || lng || i18n.resolvedLanguage || i18n.language,
            );
            if (langRef.current !== next) {
                langRef.current = next;
                setCurrentLang(next);
            }
        };

        i18n.on('languageChanged', syncLang);
        return () => {
            i18n.off('languageChanged', syncLang);
        };
    }, [i18n, lang]);

    const styles = useMantraStyles(activeLang, theme);

    const [mantras, setMantras] = useState<MantraItem[]>(DEFAULT_MANTRAS);
    const [activeId, setActiveId] = useState<string>('radhe-radhe');
    const [isSelecting, setIsSelecting] = useState(false);

    const isMountedRef = useRef(true);
    const selectingRef = useRef(false);
    const loadInFlightRef = useRef<Promise<void> | null>(null);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const loadMantrasState = useCallback(async () => {
        if (loadInFlightRef.current) {
            return loadInFlightRef.current;
        }

        const task = (async () => {
            try {
                const [list, active] = await Promise.all([
                    getSavedMantras(),
                    getActiveMantra(),
                ]);
                if (!isMountedRef.current) return;
                if (Array.isArray(list) && list.length > 0) {
                    setMantras(list);
                }
                if (active?.id) {
                    setActiveId(active.id);
                }
            } catch {
                // Fallback to DEFAULT_MANTRAS on storage read failure
            } finally {
                loadInFlightRef.current = null;
            }
        })();

        loadInFlightRef.current = task;
        return task;
    }, []);

    useFocusEffect(
        useCallback(() => {
            void loadMantrasState();
        }, [loadMantrasState]),
    );

    const screenStrings = useMemo(
        () => ({
            headerTitle: String(
                t('mantras.headerTitle', {
                    lng: activeLang,
                    defaultValue: activeLang === 'hi' ? 'मंत्र' : 'Mantras',
                }),
            ),
            listTitle: String(
                t('mantras.listTitle', {
                    lng: activeLang,
                    defaultValue:
                        activeLang === 'hi' ? 'मंत्र चुनें' : 'Select a Mantra',
                }),
            ),
            activeLabel: String(
                t('mantras.active', {
                    lng: activeLang,
                    defaultValue: activeLang === 'hi' ? 'सक्रिय' : 'Active',
                }),
            ),
            selectLabel: String(
                t('mantras.select', {
                    lng: activeLang,
                    defaultValue: activeLang === 'hi' ? 'चुनें' : 'Select',
                }),
            ),
        }),
        [t, activeLang],
    );

    const handleSelectMantra = useCallback(
        async (item: MantraItem) => {
            if (selectingRef.current) return;
            selectingRef.current = true;
            setIsSelecting(true);

            try {
                const localizedName = getLocalizedMantraName(item, activeLang);
                const localizedFullLine = getLocalizedMantraFullLine(item, activeLang);

                await setActiveMantra({
                    ...item,
                    name: localizedName,
                    fullLine: localizedFullLine,
                });

                if (isMountedRef.current) {
                    setActiveId(item.id);
                }

                (navigation as { navigate: (name: string) => void }).navigate(
                    'MalaMode',
                );
            } finally {
                selectingRef.current = false;
                if (isMountedRef.current) {
                    setIsSelecting(false);
                }
            }
        },
        [activeLang, navigation],
    );

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (name: string) => void }).navigate('HomeTab');
        }
    }, [navigation]);

    const listHeader = useMemo(
        () => (
            <Text style={styles.listTitle} allowFontScaling={false}>
                {screenStrings.listTitle}
            </Text>
        ),
        [styles.listTitle, screenStrings.listTitle],
    );

    const renderMantraItem = useCallback(
        ({ item }: { item: MantraItem }) => (
            <MantraRow
                item={item}
                isActive={item.id === activeId}
                isDisabled={isSelecting}
                language={activeLang}
                fallbackBadgeColor={palette.secondary}
                activeLabel={screenStrings.activeLabel}
                selectLabel={screenStrings.selectLabel}
                styles={styles}
                onSelect={handleSelectMantra}
            />
        ),
        [
            activeId,
            isSelecting,
            activeLang,
            palette.secondary,
            screenStrings.activeLabel,
            screenStrings.selectLabel,
            handleSelectMantra,
            styles,
        ],
    );

    return (
        <View style={styles.container}>
            <AppHeader
                variant="back"
                title={screenStrings.headerTitle}
                onBackPress={handleBackPress}
                gradientKey="japCounter"
                theme={theme}
                language={activeLang}
            />

            <FlatList
                data={mantras}
                keyExtractor={keyExtractor}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={listHeader}
                renderItem={renderMantraItem}
                initialNumToRender={8}
                maxToRenderPerBatch={8}
                windowSize={5}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

export default memo(Mantra);