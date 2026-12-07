
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Dimensions,
  Pressable,
  StatusBar,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Props, Slide } from '@/navigation/types';
import { languages, slides } from '@/constants/data';
const { width } = Dimensions.get('window');
import useOnboardingStyles from './styles';
import PrimaryButton from '@/components/PrimaryButton/PrimaryButton';

const LANGUAGE_KEY = 'APP_LANGUAGE';
const ONBOARDING_KEY = 'ONBOARDING_COMPLETED';

const Onboarding = ({ navigation }: Props) => {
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
      console.log(
        'Selected translation:',
        i18n.t('onboarding.selectLanguage'),
      );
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
      <View style={styles.topDecoration}>
        <View style={styles.glowCircle} />
        <Text style={styles.slideEmoji}>
          {item.emoji}
        </Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.heading}>
          {t(item.title)}
        </Text>
        <Text style={styles.description}>
          {t(item.description)}
        </Text>
      </View>
      <View style={styles.bottomDecoration}>
        <Text style={styles.decorLeaf}>✦</Text>
        <Text style={styles.decorFlower}>❀</Text>
        <Text style={styles.decorLeaf}>✦</Text>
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
                    currentIndex === index &&
                      styles.activeDot,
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
                  }
                >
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
                      <Text style={styles.check}>✓</Text>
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

export default Onboarding;
