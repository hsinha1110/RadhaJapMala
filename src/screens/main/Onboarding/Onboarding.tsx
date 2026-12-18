import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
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

import { Props, Slide } from '@/navigation/types';
import { languages, slides } from '@/constants/data';
import { ICONS } from '@/assets/icons';
import { Colors, ThemeType } from '@/styles/colors';
import useOnboardingStyles from './styles';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';
import { setAppLanguage } from '@/utils/languageStorage';

const LANGUAGE_KEY = 'APP_LANGUAGE';
const APP_LANGUAGE_STORAGE_KEY = '@radha_naam_jap_app_language_v1';
const ONBOARDING_KEY = 'ONBOARDING_COMPLETED';

const normalizeLangCode = (lng?: string | null): string =>
  (lng || 'hi').split('-')[0].trim().toLowerCase();

const persistSelectedLanguage = async (langCode: string): Promise<void> => {
  await Promise.all([
    AsyncStorage.setItem(LANGUAGE_KEY, langCode),
    AsyncStorage.setItem(APP_LANGUAGE_STORAGE_KEY, langCode),
  ]);
  try {
    await setAppLanguage(langCode);
  } catch {
    // Fallback AsyncStorage keys are already persisted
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
  styles: OnboardingStyles;
  onSelect: (langCode: string) => void;
}

const LanguageOptionRow = memo<LanguageRowProps>(
  ({ id, name, selected, styles, onSelect }) => {
    const handlePress = useCallback(() => {
      onSelect(id);
    }, [id, onSelect]);

    return (
      <Pressable
        style={[styles.languageItem, selected && styles.selectedLanguage]}
        onPress={handlePress}
      >
        <Text
          style={[
            styles.languageName,
            selected && styles.selectedLanguageName,
          ]}
        >
          {name}
        </Text>

        <View style={[styles.radio, selected && styles.radioSelected]}>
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

const Onboarding: React.FC<OnboardingProps> = ({ navigation, activeTheme }) => {
  const flatListRef = useRef<FlatList<Slide>>(null);
  const lastPersistedLangRef = useRef<string | null>(null);
  const { i18n } = useTranslation();
  const { width } = useWindowDimensions();

  const theme: ThemeType = useMemo(
    () => (activeTheme && activeTheme in Colors ? activeTheme : 'lightPurple'),
    [activeTheme],
  );

  const initialLanguage = useMemo(
    () => normalizeLangCode(i18n.resolvedLanguage || i18n.language || 'hi'),
    [i18n.resolvedLanguage, i18n.language],
  );

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showLanguage, setShowLanguage] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] =
    useState<string>(initialLanguage);
  const [loading, setLoading] = useState<boolean>(false);

  const activeLng = useMemo(
    () => normalizeLangCode(selectedLanguage || initialLanguage || 'hi'),
    [selectedLanguage, initialLanguage],
  );

  const fixedT = useMemo(() => i18n.getFixedT(activeLng), [i18n, activeLng]);
  const styles = useOnboardingStyles(false, theme, activeLng);

  const slideWidthStyle = useMemo(
    () => (width > 0 ? [styles.slide, { width }] : styles.slide),
    [styles.slide, width],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width <= 0) {
        return;
      }
      const nextIndex = Math.max(
        0,
        Math.min(
          slides.length - 1,
          Math.round(event.nativeEvent.contentOffset.x / width),
        ),
      );
      setCurrentIndex(prev => (prev === nextIndex ? prev : nextIndex));
    },
    [width],
  );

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

  const handleLanguageSelect = useCallback(
    (languageId: string) => {
      const cleanLang = normalizeLangCode(languageId);
      if (cleanLang === selectedLanguage) {
        return;
      }

      setSelectedLanguage(cleanLang);
      void (async () => {
        try {
          await i18n.changeLanguage(cleanLang);
          await persistSelectedLanguage(cleanLang);
          lastPersistedLangRef.current = cleanLang;
        } catch (error) {
          if (__DEV__) {
            console.log('Language selection error:', error);
          }
        }
      })();
    },
    [i18n, selectedLanguage],
  );

  const handleContinue = useCallback(async () => {
    if (loading) {
      return;
    }

    const cleanLang = activeLng;
    try {
      setLoading(true);

      if (lastPersistedLangRef.current !== cleanLang) {
        if (i18n.language !== cleanLang) {
          await i18n.changeLanguage(cleanLang);
        }
        await persistSelectedLanguage(cleanLang);
        lastPersistedLangRef.current = cleanLang;
      }

      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');

      navigation.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      });
    } catch (error) {
      if (__DEV__) {
        console.log('Onboarding completion error:', error);
      }
    } finally {
      setLoading(false);
    }
  }, [loading, activeLng, i18n, navigation]);

  const renderSlide = useCallback(
    ({ item }: { item: Slide }) => (
      <View style={slideWidthStyle}>
        <Image
          source={ICONS.onboarding}
          style={styles.slideImage}
          resizeMode="contain"
          fadeDuration={0}
        />
        <View style={styles.content}>
          <Text style={styles.heading}>{fixedT(item.title)}</Text>
          <Text style={styles.description}>{fixedT(item.description)}</Text>
        </View>
      </View>
    ),
    [slideWidthStyle, styles.slideImage, styles.content, styles.heading, styles.description, fixedT],
  );

  const keyExtractor = useCallback((item: Slide) => item.id, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<Slide> | null | undefined, index: number) => ({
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
          />

          <View style={styles.footer}>
            <View style={styles.pagination}>
              {slides.map((item, index) => (
                <View
                  key={item.id}
                  style={[
                    styles.dot,
                    currentIndex === index && styles.activeDot,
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
              const langCode = normalizeLangCode(language.id);
              return (
                <LanguageOptionRow
                  key={language.id}
                  id={langCode}
                  name={language.name}
                  selected={activeLng === langCode}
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
              loading={loading}
              onPress={handleContinue}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default memo(Onboarding);