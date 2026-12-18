import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

import { ThemeType } from '@/styles/colors';
import { AARTIS_DATA, SUPPORTED_LANGUAGES } from '@/constants/data';
import { AartiRowProps } from '@/navigation/types';
import useAartisStyles from '@/screens/main/Aartiyaan/styles';
import { AartiDataItem, AartiLangCode, LocalizedAartiText } from '@/components/AartiLyricsModal/AartiLyricsModalProps';
import AartiLyricsModal from '@/components/AartiLyricsModal/AartiLyricsModal';

type AartiyaanProps = {
  lang?: string;
};

const SUPPORTED_LANG_SET = new Set<string>(
  Array.from(SUPPORTED_LANGUAGES as Iterable<string>),
);

const normalizeLang = (lng?: string): AartiLangCode => {
  const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
  return SUPPORTED_LANG_SET.has(base) ? (base as AartiLangCode) : 'hi';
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

const AartiRow = memo<AartiRowProps>(({ item, language, styles, onSelect }) => {
  const handlePress = useCallback(() => {
    onSelect(item);
  }, [onSelect, item]);

  const title = getLocalizedText(item.title, language);
  const subtitle = getLocalizedText(item.subtitle, language);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={handlePress}
    >
      <View style={styles.cardTextWrap}>
        <Text style={styles.cardTitle} allowFontScaling={false}>
          {title}
        </Text>
        <Text style={styles.cardSubtitle} allowFontScaling={false}>
          {subtitle}
        </Text>
      </View>
      <Text style={styles.cardChevron} allowFontScaling={false}>
        ›
      </Text>
    </TouchableOpacity>
  );
});

AartiRow.displayName = 'AartiRow';

const keyExtractor = (item: AartiDataItem) => item.id;

const Aartiyaan: React.FC<AartiyaanProps> = ({ lang }) => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<{
    canGoBack: () => boolean;
    goBack: () => void;
    navigate: (route: string) => void;
  }>();
  const colorScheme = useColorScheme();
  const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';

  const [currentLang, setCurrentLang] = useState<AartiLangCode>(() =>
    normalizeLang(lang || i18n.resolvedLanguage || i18n.language),
  );
  const activeLang = normalizeLang(
    lang || currentLang || i18n.resolvedLanguage || i18n.language,
  );
  const langRef = useRef<AartiLangCode>(activeLang);
  langRef.current = activeLang;

  const [selectedAarti, setSelectedAarti] = useState<AartiDataItem | null>(
    null,
  );

  useEffect(() => {
    const handleLangChange = (lng?: string) => {
      const next = normalizeLang(
        lang || lng || i18n.resolvedLanguage || i18n.language,
      );
      if (langRef.current !== next) {
        langRef.current = next;
        setCurrentLang(next);
      }
    };

    i18n.on('languageChanged', handleLangChange);
    return () => {
      i18n.off('languageChanged', handleLangChange);
    };
  }, [i18n, lang]);

  const styles = useAartisStyles(activeLang, theme);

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
      <AartiRow
        item={item}
        language={activeLang}
        styles={styles}
        onSelect={handleSelectAarti}
      />
    ),
    [activeLang, handleSelectAarti, styles],
  );

  const localizedSelectedAarti = useMemo<AartiDataItem | null>(() => {
    if (!selectedAarti) {
      return null;
    }
    return {
      ...selectedAarti,
      title: {
        ...selectedAarti.title,
        [activeLang]: getLocalizedText(selectedAarti.title, activeLang),
      },
      subtitle: {
        ...selectedAarti.subtitle,
        [activeLang]: getLocalizedText(selectedAarti.subtitle, activeLang),
      },
      summary: {
        ...selectedAarti.summary,
        [activeLang]: getLocalizedText(selectedAarti.summary, activeLang),
      },
      lyrics: {
        ...selectedAarti.lyrics,
        [activeLang]: getLocalizedText(selectedAarti.lyrics, activeLang),
      },
    };
  }, [selectedAarti, activeLang]);

  const headerTitle = t('aartiyaan.headerTitle', { lng: activeLang });
  const closeLabel = t('common.close', { lng: activeLang });

  return (
    <View style={styles.container}>
      <AppHeader
        variant="back"
        title={headerTitle}
        onBackPress={handleBackPress}
        gradientKey="japCounter"
        theme={theme}
        language={activeLang}
      />

      <FlatList
        data={AARTIS_DATA}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        removeClippedSubviews
      />

      <AartiLyricsModal
        visible={Boolean(localizedSelectedAarti)}
        aarti={localizedSelectedAarti}
        language={activeLang}
        theme={theme}
        closeLabel={closeLabel}
        onClose={handleCloseLyrics}
      />
    </View>
  );
};

export default memo(Aartiyaan);