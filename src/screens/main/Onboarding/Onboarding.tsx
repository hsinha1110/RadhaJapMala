
import React, {
    memo,
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    FlatList,
    Image,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    StatusBar,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import type { Props, Slide } from '@/navigation/types';

import { languages, slides } from '@/constants/data';
import { ICONS } from '@/assets/icons';

import { Colors } from '@/styles/colors';
import type { ThemeType } from '@/styles/colors';

import useOnboardingStyles from './styles';

import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

import { setAppLanguage } from '@/utils/languageStorage';

const LANGUAGE_KEY = 'APP_LANGUAGE';
const APP_LANGUAGE_STORAGE_KEY = '@radha_naam_jap_app_language_v1';
const ONBOARDING_KEY = 'ONBOARDING_COMPLETED';

const normalizeLangCode = (lng?: string | null): string =>
    (lng || 'hi')
        .trim()
        .toLowerCase()
        .split(/[-_]/)[0];

const persistSelectedLanguage = async (
    langCode: string,
): Promise<void> => {
    await Promise.all([
        AsyncStorage.setItem(LANGUAGE_KEY, langCode),
        AsyncStorage.setItem(APP_LANGUAGE_STORAGE_KEY, langCode),
    ]);

    try {
        await setAppLanguage(langCode);
    } catch {
        // Fallback AsyncStorage keys are already persisted.
    }
};

interface OnboardingProps extends Props {
    activeTheme?: ThemeType;
}

type OnboardingStyles = ReturnType<typeof useOnboardingStyles>;

interface LanguageRowProps {
    id: string;
    name: string;
    selected: boolean;
    disabled?: boolean;
    styles: OnboardingStyles;
    onSelect: (langCode: string) => void;
}

const LanguageOptionRow = memo<LanguageRowProps>(
    ({
        id,
        name,
        selected,
        disabled = false,
        styles,
        onSelect,
    }) => {
        const handlePress = useCallback(() => {
            onSelect(id);
        }, [id, onSelect]);

        return (
            <Pressable
                style={[
                    styles.languageItem,
                    selected && styles.selectedLanguage,
                    disabled && styles.languageItemDisabled,
                ]}
                onPress={handlePress}
                disabled={disabled}
                accessibilityRole="radio"
                accessibilityState={{
                    checked: selected,
                    disabled,
                }}
            >
                <Text
                    style={[
                        styles.languageName,
                        selected && styles.selectedLanguageName,
                    ]}
                >
                    {name}
                </Text>

                <View
                    style={[
                        styles.radio,
                        selected && styles.radioSelected,
                    ]}
                >
                    {selected && (
                        <View style={styles.checkMark}>
                            <View style={styles.checkShort} />
                            <View style={styles.checkLong} />
                        </View>
                    )}
                </View>
            </Pressable>
        );
    },
);

LanguageOptionRow.displayName = 'LanguageOptionRow';

const Onboarding: React.FC<OnboardingProps> = ({
    navigation,
    activeTheme,
}) => {
    const flatListRef = useRef<FlatList<Slide>>(null);

    const lastPersistedLangRef = useRef<string | null>(null);
    const languageChangeRef = useRef(false);
    const continueRef = useRef(false);

    const { i18n } = useTranslation();

    const { width } = useWindowDimensions();

    // Theme
    const theme: ThemeType = useMemo(
        () =>
            activeTheme && activeTheme in Colors
                ? activeTheme
                : 'lightPurple',
        [activeTheme],
    );

    // Initial language
    const initialLanguage = normalizeLangCode(
        i18n.resolvedLanguage || i18n.language || 'hi',
    );

    // State
    const [currentIndex, setCurrentIndex] = useState(0);

    const [showLanguage, setShowLanguage] = useState(false);

    const [selectedLanguage, setSelectedLanguage] =
        useState(initialLanguage);

    const [loading, setLoading] = useState(false);

    const [languageChanging, setLanguageChanging] =
        useState(false);

    // Active language
    const activeLng = normalizeLangCode(
        selectedLanguage || initialLanguage,
    );

    // Translation
    const fixedT = useMemo(
        () => i18n.getFixedT(activeLng),
        [i18n, activeLng],
    );

    // Styles
    const styles = useOnboardingStyles(
        false,
        theme,
        activeLng,
    );

    // Slide width
    const slideWidthStyle = useMemo(
        () => ({
            width,
        }),
        [width],
    );

    // Handle slide scrolling
    const handleScroll = useCallback(
        (
            event: NativeSyntheticEvent<NativeScrollEvent>,
        ) => {
            if (width <= 0) {
                return;
            }

            const nextIndex = Math.max(
                0,
                Math.min(
                    slides.length - 1,
                    Math.round(
                        event.nativeEvent.contentOffset.x / width,
                    ),
                ),
            );

            setCurrentIndex(previous =>
                previous === nextIndex
                    ? previous
                    : nextIndex,
            );
        },
        [width],
    );

    // Next slide
    const handleNext = useCallback(() => {
        if (currentIndex < slides.length - 1) {
            flatListRef.current?.scrollToIndex({
                index: currentIndex + 1,
                animated: true,
            });
        } else {
            setShowLanguage(true);
        }
    }, [currentIndex]);

    // Language selection
    const handleLanguageSelect = useCallback(
        async (languageId: string) => {
            const cleanLang = normalizeLangCode(languageId);

            if (
                cleanLang === selectedLanguage ||
                languageChangeRef.current ||
                loading
            ) {
                return;
            }

            languageChangeRef.current = true;
            setLanguageChanging(true);

            // Update UI immediately.
            setSelectedLanguage(cleanLang);

            try {
                await i18n.changeLanguage(cleanLang);

                await persistSelectedLanguage(cleanLang);

                lastPersistedLangRef.current = cleanLang;
            } catch (error) {
                if (__DEV__) {
                    console.log(
                        'Language selection error:',
                        error,
                    );
                }
            } finally {
                languageChangeRef.current = false;
                setLanguageChanging(false);
            }
        },
        [i18n, selectedLanguage, loading],
    );

    // Continue onboarding
    const handleContinue = useCallback(async () => {
        if (
            loading ||
            languageChanging ||
            languageChangeRef.current ||
            continueRef.current
        ) {
            return;
        }

        continueRef.current = true;
        setLoading(true);

        const cleanLang = activeLng;

        try {
            if (
                lastPersistedLangRef.current !== cleanLang
            ) {
                if (
                    normalizeLangCode(
                        i18n.resolvedLanguage || i18n.language,
                    ) !== cleanLang
                ) {
                    await i18n.changeLanguage(cleanLang);
                }

                await persistSelectedLanguage(cleanLang);

                lastPersistedLangRef.current = cleanLang;
            }

            await AsyncStorage.setItem(
                ONBOARDING_KEY,
                'true',
            );

            navigation.reset({
                index: 0,
                routes: [{ name: 'Splash' }],
            });
        } catch (error) {
            if (__DEV__) {
                console.log(
                    'Onboarding completion error:',
                    error,
                );
            }
        } finally {
            continueRef.current = false;
            setLoading(false);
        }
    }, [
        loading,
        languageChanging,
        activeLng,
        i18n,
        navigation,
    ]);

    // Render slide
    const renderSlide = useCallback(
        ({ item }: { item: Slide }) => (
            <View
                style={[
                    styles.slide,
                    slideWidthStyle,
                ]}
            >
                <Image
                    source={ICONS.onboarding}
                    style={styles.slideImage}
                    resizeMode="contain"
                    fadeDuration={0}
                />

                <View style={styles.content}>
                    <Text style={styles.heading}>
                        {fixedT(item.title)}
                    </Text>

                    <Text style={styles.description}>
                        {fixedT(item.description)}
                    </Text>
                </View>
            </View>
        ),
        [
            styles.slide,
            styles.slideImage,
            styles.content,
            styles.heading,
            styles.description,
            slideWidthStyle,
            fixedT,
        ],
    );

    // FlatList key
    const keyExtractor = useCallback(
        (item: Slide) => item.id,
        [],
    );

    // FlatList item layout
    const getItemLayout = useCallback(
        (
            _data: ArrayLike<Slide> | null | undefined,
            index: number,
        ) => ({
            length: width,
            offset: width * index,
            index,
        }),
        [width],
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar />

            {!showLanguage ? (
                <>
                    <FlatList
                        ref={flatListRef}
                        data={slides}
                        renderItem={renderSlide}
                        keyExtractor={keyExtractor}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={handleScroll}
                        bounces={false}
                        getItemLayout={getItemLayout}
                        initialNumToRender={1}
                        maxToRenderPerBatch={2}
                        windowSize={3}
                        removeClippedSubviews
                        extraData={width}
                    />

                    <View style={styles.footer}>
                        <View style={styles.pagination}>
                            {slides.map((item, index) => (
                                <View
                                    key={item.id}
                                    style={[
                                        styles.dot,
                                        currentIndex === index &&
                                            styles.activeDot,
                                    ]}
                                />
                            ))}
                        </View>

                        <PrimaryButton
                            buttonStyle={styles.primaryButton}
                            title={fixedT('common.next')}
                            onPress={handleNext}
                        />
                    </View>
                </>
            ) : (
                <View style={styles.languageContainer}>
                    <Text style={styles.languageHeading}>
                        {fixedT('onboarding.selectLanguage')}
                    </Text>

                    <Text style={styles.languageSubtitle}>
                        {fixedT('onboarding.languageSubtitle')}
                    </Text>

                    <View style={styles.languageList}>
                        {languages.map(language => {
                            const langCode = normalizeLangCode(
                                language.id,
                            );

                            return (
                                <LanguageOptionRow
                                    key={language.id}
                                    id={langCode}
                                    name={language.name}
                                    selected={activeLng === langCode}
                                    disabled={
                                        languageChanging || loading
                                    }
                                    styles={styles}
                                    onSelect={handleLanguageSelect}
                                />
                            );
                        })}
                    </View>

                    <View style={styles.languageFooter}>
                        <PrimaryButton
                            buttonStyle={styles.primaryButton}
                            title={fixedT('common.continue')}
                            loadingTitle={fixedT('common.loading')}
                            loading={loading || languageChanging}
                            disabled={
                                loading || languageChanging
                            }
                            onPress={handleContinue}
                        />
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
};

Onboarding.displayName = 'Onboarding';

export default memo(Onboarding);
