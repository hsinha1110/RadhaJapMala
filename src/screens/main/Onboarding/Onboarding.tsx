
import React, { memo, useRef, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  Dimensions,
  Pressable,
  StatusBar,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Image,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Props, Slide } from '@/navigation/types';
import { languages, slides } from '@/constants/data';
import { ICONS } from '@/assets/icons';
import useOnboardingStyles from './styles';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

const { width } = Dimensions.get('window');

const LANGUAGE_KEY = 'APP_LANGUAGE';
const ONBOARDING_KEY = 'ONBOARDING_COMPLETED';

const Onboarding: React.FC<Props> = ({ navigation }) => {
  const flatListRef = useRef<FlatList<Slide>>(null);

  const { t, i18n } = useTranslation();

  const currentLanguage =
    i18n.resolvedLanguage || i18n.language || 'hi';

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showLanguage, setShowLanguage] = useState(false);

  const [selectedLanguage, setSelectedLanguage] =
    useState(currentLanguage);

  const [loading, setLoading] = useState(false);

  const styles = useOnboardingStyles(
    false,
    'light',
    selectedLanguage,
  );

  // Slide pagination
  const handleScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(
      event.nativeEvent.contentOffset.x / width,
    );

    setCurrentIndex(index);
  };

  // Next onboarding slide
  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      setShowLanguage(true);
    }
  };

  // Change application language
  const handleLanguageSelect = async (languageId: string) => {
    try {
      setSelectedLanguage(languageId);

      await i18n.changeLanguage(languageId);

      await AsyncStorage.setItem(
        LANGUAGE_KEY,
        languageId,
      );

      console.log('Selected language:', i18n.language);
    } catch (error) {
      console.log('Language selection error:', error);
    }
  };

  // Complete onboarding
  const handleContinue = async () => {
    if (loading) {
      return;
    }

    try {
      setLoading(true);

      await i18n.changeLanguage(selectedLanguage);

      await AsyncStorage.setItem(
        LANGUAGE_KEY,
        selectedLanguage,
      );

      await AsyncStorage.setItem(
        ONBOARDING_KEY,
        'true',
      );

      navigation.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      });
    } catch (error) {
      console.log('Onboarding completion error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Render onboarding slides
  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={styles.slide}>
      <Image source={ICONS.onboarding} style={styles.slideImage} />
      <View style={styles.content}>
        <Text style={styles.heading}>
          {t(item.title)}
        </Text>

        <Text style={styles.description}>
          {t(item.description)}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {!showLanguage ? (
        <>
          <FlatList
            ref={flatListRef}
            data={slides}
            renderItem={renderSlide}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
            bounces={false}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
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
              title={t('common.next')}
              onPress={handleNext}
            />
          </View>
        </>
      ) : (
        <View style={styles.languageContainer}>
          <Text style={styles.languageHeading}>
            {t('onboarding.selectLanguage')}
          </Text>

          <Text style={styles.languageSubtitle}>
            {t('onboarding.languageSubtitle')}
          </Text>

          <View style={styles.languageList}>
            {languages.map(language => {
              const selected =
                selectedLanguage === language.id;

              return (
                <Pressable
                  key={language.id}
                  style={[
                    styles.languageItem,
                    selected && styles.selectedLanguage,
                  ]}
                  onPress={() =>
                    handleLanguageSelect(language.id)
                  }>
                  <Text style={styles.languageName}>
                    {language.name}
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
            })}
          </View>

          <View style={styles.languageFooter}>
            <PrimaryButton
              buttonStyle={styles.primaryButton}
              title={t('common.continue')}
              loadingTitle={t('common.loading')}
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
