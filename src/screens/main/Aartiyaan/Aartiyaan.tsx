import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

import AppHeader from '@/components/AppHeader/AppHeader';
import AartiLyricsModal, {
  AartiDataItem,
  AartiLangCode,
  LocalizedAartiText,
} from '@/components/AartiLyricsModal/AartiLyricsModal';
import { ThemeType } from '@/styles/colors';
import useAartisStyles from './styles';
import { AARTIS_DATA, UI_TEXT } from '@/constants/data';

const SUPPORTED_LANGS: AartiLangCode[] = ['hi', 'en', 'mr', 'gu', 'bn', 'ta'];

const normalizeLang = (lng?: string): AartiLangCode => {
  const base = (lng || 'hi').split('-')[0].toLowerCase() as AartiLangCode;
  return SUPPORTED_LANGS.includes(base) ? base : 'hi';
};

const getLocalizedText = (
  content: Partial<LocalizedAartiText> | undefined,
  lang: AartiLangCode,
): string => {
  if (!content) {
    return '';
  }
  return (
    content[lang]?.trim() ||
    content.hi?.trim() ||
    content.en?.trim() ||
    ''
  );
};



const Aartiyaan: React.FC = () => {
  const { i18n } = useTranslation();
  const navigation = useNavigation<{
    canGoBack: () => boolean;
    goBack: () => void;
    navigate: (route: string) => void;
  }>();
  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';

  const [currentLang, setCurrentLang] = useState<AartiLangCode>(() =>
    normalizeLang(i18n.resolvedLanguage || i18n.language),
  );
  const [selectedAarti, setSelectedAarti] = useState<AartiDataItem | null>(
    null,
  );

  useEffect(() => {
    const handleLangChange = (lng?: string) => {
      setCurrentLang(
        normalizeLang(lng || i18n.resolvedLanguage || i18n.language),
      );
    };

    handleLangChange();
    i18n.on('languageChanged', handleLangChange);
    return () => {
      i18n.off('languageChanged', handleLangChange);
    };
  }, [i18n]);

  const styles = useAartisStyles(currentLang, theme);

  const handleBackPress = useCallback(() => {
    if (selectedAarti) {
      setSelectedAarti(null);
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate('Home');
  }, [navigation, selectedAarti]);

  const handleSelectAarti = useCallback((item: AartiDataItem) => {
    setSelectedAarti(item);
  }, []);

  const handleCloseLyrics = useCallback(() => {
    setSelectedAarti(null);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: AartiDataItem }) => (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => handleSelectAarti(item)}
      >
        <View style={styles.cardTextWrap}>
          <Text style={styles.cardTitle}>
            {getLocalizedText(item.title, currentLang)}
          </Text>
          <Text style={styles.cardSubtitle}>
            {getLocalizedText(item.subtitle, currentLang)}
          </Text>
        </View>
        <Text style={styles.cardChevron}>›</Text>
      </TouchableOpacity>
    ),
    [currentLang, handleSelectAarti, styles],
  );

  const localizedSelectedAarti: AartiDataItem | null = selectedAarti
    ? {
      ...selectedAarti,
      title: {
        ...selectedAarti.title,
        [currentLang]: getLocalizedText(selectedAarti.title, currentLang),
      },
      subtitle: {
        ...selectedAarti.subtitle,
        [currentLang]: getLocalizedText(selectedAarti.subtitle, currentLang),
      },
      summary: {
        ...selectedAarti.summary,
        [currentLang]: getLocalizedText(selectedAarti.summary, currentLang),
      },
      lyrics: {
        ...selectedAarti.lyrics,
        [currentLang]: getLocalizedText(selectedAarti.lyrics, currentLang),
      },
    }
    : null;

  return (
    <View style={styles.container}>
      <AppHeader
        variant="back"
        title={UI_TEXT.headerTitle[currentLang]}
        onBackPress={handleBackPress}
        gradientKey="japCounter"
        theme={theme}
        language={currentLang}
      />

      <FlatList
        data={[...AARTIS_DATA]}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <AartiLyricsModal
        visible={Boolean(localizedSelectedAarti)}
        aarti={localizedSelectedAarti}
        language={currentLang}
        theme={theme}
        closeLabel={UI_TEXT.close[currentLang]}
        onClose={handleCloseLyrics}
      />
    </View>
  );
};

export default memo(Aartiyaan);