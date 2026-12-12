import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import MainStack from './src/navigation/MainStack';
import i18n, { initLanguage } from '@/lang/i18n';
import useAppStyles from '@/styles/appStyles';
import { getSavedLanguage } from '@/utils/languageStorage';

const App = () => {
  const [isReady, setIsReady] = useState(false);
  const [activeLang, setActiveLang] = useState<string>(
    (i18n.resolvedLanguage || i18n.language || 'hi').split('-')[0],
  );
  const styles = useAppStyles();

  useEffect(() => {
    let isMounted = true;

    const handleLanguageChanged = (lng: string) => {
      const cleanLang = (lng || 'hi').split('-')[0];
      if (isMounted) {
        setActiveLang(cleanLang);
      }
    };

    i18n.on('languageChanged', handleLanguageChanged);

    const initializeApp = async () => {
      try {
        const savedLang = await getSavedLanguage();
        const normalizedSaved = savedLang ? savedLang.split('-')[0] : null;

        await initLanguage();

        if (normalizedSaved && i18n.language !== normalizedSaved) {
          await i18n.changeLanguage(normalizedSaved);
        }

        const resolved = (
          normalizedSaved ||
          i18n.resolvedLanguage ||
          i18n.language ||
          'hi'
        ).split('-')[0];

        if (isMounted) {
          setActiveLang(resolved);
        }
      } catch (error) {
        console.log('App initialization error:', error);
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    };

    void initializeApp();

    return () => {
      isMounted = false;
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  const navigationTree = useMemo(
    () => (
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <MainStack />
      </NavigationContainer>
    ),
    [],
  );

  if (!isReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return navigationTree;
};

export default App;