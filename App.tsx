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
    i18n.resolvedLanguage || i18n.language || 'hi',
  );
  const styles = useAppStyles();

  useEffect(() => {
    let isMounted = true;

    const initializeApp = async () => {
      try {
        await initLanguage();
        const savedLang = await getSavedLanguage();
        if (savedLang && savedLang !== i18n.language) {
          await i18n.changeLanguage(savedLang);
        }
        if (isMounted) {
          setActiveLang(i18n.resolvedLanguage || i18n.language || 'hi');
        }
      } catch (error) {
        console.log('App initialization error:', error);
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    };

    const handleLanguageChanged = (lng: string) => {
      if (isMounted) {
        setActiveLang(lng);
      }
    };

    i18n.on('languageChanged', handleLanguageChanged);
    initializeApp();

    return () => {
      isMounted = false;
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  const navigationTree = useMemo(
    () => (
      <NavigationContainer key={activeLang}>
        <StatusBar barStyle="dark-content" />
        <MainStack />
      </NavigationContainer>
    ),
    [activeLang],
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