import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
    FlatList,
    Text,
    TouchableOpacity,
    View,
    useColorScheme,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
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

type LangCode = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

type LocalizedStrings = {
    headerTitle: string;
    listTitle: string;
    activeLabel: string;
    selectLabel: string;
};

const MANTRA_SCREEN_STRINGS: Record<LangCode, LocalizedStrings> = {
    hi: {
        headerTitle: 'मंत्र चुनें',
        listTitle: 'माला जप के लिए मंत्र चुनें',
        activeLabel: 'सक्रिय ✓',
        selectLabel: 'चुनें',
    },
    en: {
        headerTitle: 'Select Mantra',
        listTitle: 'Select Deity / Mantra for Mala',
        activeLabel: 'Active ✓',
        selectLabel: 'Select',
    },
    mr: {
        headerTitle: 'मंत्र निवडा',
        listTitle: 'माळ जपासाठी मंत्र निवडा',
        activeLabel: 'सक्रिय ✓',
        selectLabel: 'निवडा',
    },
    gu: {
        headerTitle: 'મંત્ર પસંદ કરો',
        listTitle: 'માળા જપ માટે મંત્ર પસંદ કરો',
        activeLabel: 'સક્રિય ✓',
        selectLabel: 'પસંદ કરો',
    },
    bn: {
        headerTitle: 'মন্ত্র বেছে নিন',
        listTitle: 'মালা জপের জন্য মন্ত্র বেছে নিন',
        activeLabel: 'সক্রিয় ✓',
        selectLabel: 'বাছুন',
    },
    ta: {
        headerTitle: 'மந்திரத்தைத் தேர்ந்தெடுக்கவும்',
        listTitle: 'மாலா ஜெபத்திற்கான மந்திரத்தைத் தேர்ந்தெடுக்கவும்',
        activeLabel: 'செயலில் ✓',
        selectLabel: 'தேர்ந்தெடு',
    },
};

const resolveLangCode = (lng?: string): LangCode => {
    const base = (lng || 'hi').split('-')[0].toLowerCase();
    if (
        base === 'hi' ||
        base === 'en' ||
        base === 'mr' ||
        base === 'gu' ||
        base === 'bn' ||
        base === 'ta'
    ) {
        return base;
    }
    return 'hi';
};

const Mantra: React.FC = () => {
    const { i18n } = useTranslation();
    const navigation = useNavigation();
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette: AppColors = useMemo(
        () => Colors[theme] ?? Colors.light,
        [theme],
    );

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

    const langCode = useMemo(() => resolveLangCode(currentLang), [currentLang]);
    const styles = useMantraStyles(currentLang, theme);

    const [mantras, setMantras] = useState<MantraItem[]>(DEFAULT_MANTRAS);
    const [activeId, setActiveId] = useState<string>('radhe-radhe');

    useEffect(() => {
        let isMounted = true;
        (async () => {
            const list = await getSavedMantras();
            const active = await getActiveMantra();
            if (!isMounted) return;
            setMantras(list);
            if (active?.id) {
                setActiveId(active.id);
            }
        })();
        return () => {
            isMounted = false;
        };
    }, []);

    const screenStrings = useMemo(
        () => MANTRA_SCREEN_STRINGS[langCode] ?? MANTRA_SCREEN_STRINGS.hi,
        [langCode],
    );

    const navigateToMalaMode = useCallback(() => {
        (navigation as { navigate: (name: string) => void }).navigate('MalaMode');
    }, [navigation]);

    const handleSelectMantra = useCallback(
        async (item: MantraItem) => {
            const localizedName = getLocalizedMantraName(item, currentLang);
            const localizedFullLine = getLocalizedMantraFullLine(item, currentLang);
            await setActiveMantra({
                ...item,
                name: localizedName,
                fullLine: localizedFullLine,
            });
            setActiveId(item.id);
            navigateToMalaMode();
        },
        [currentLang, navigateToMalaMode],
    );

    const handleBackPress = useCallback(() => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as { navigate: (name: string) => void }).navigate('HomeTab');
        }
    }, [navigation]);

    const renderMantraItem = useCallback(
        ({ item }: { item: MantraItem }) => {
            const isActive = item.id === activeId;
            const displayName = getLocalizedMantraName(item, currentLang);
            const displaySub = item.fullLine
                ? getLocalizedMantraFullLine(item, currentLang)
                : '';

            return (
                <TouchableOpacity
                    style={[
                        styles.mantraCard,
                        isActive && styles.mantraCardActive,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleSelectMantra(item)}
                >
                    <View style={styles.mantraLeft}>
                        <View
                            style={[
                                styles.badgeCircle,
                                { backgroundColor: item.themeColor || palette.secondary },
                            ]}
                        >
                            <Text style={styles.badgeOm}>ॐ</Text>
                        </View>
                        <View style={styles.mantraTextWrap}>
                            <Text style={styles.mantraName}>{displayName}</Text>
                            {!!displaySub && (
                                <Text style={styles.mantraSub} numberOfLines={1}>
                                    {displaySub}
                                </Text>
                            )}
                        </View>
                    </View>

                    <Text style={styles.selectPill}>
                        {isActive ? screenStrings.activeLabel : screenStrings.selectLabel}
                    </Text>
                </TouchableOpacity>
            );
        },
        [
            activeId,
            currentLang,
            styles,
            palette.secondary,
            screenStrings.activeLabel,
            screenStrings.selectLabel,
            handleSelectMantra,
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
                language={currentLang}
            />

            <FlatList
                data={mantras}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    <Text style={styles.listTitle}>{screenStrings.listTitle}</Text>
                }
                renderItem={renderMantraItem}
            />
        </View>
    );
};

export default memo(Mantra);