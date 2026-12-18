
import React, { useEffect, useState } from 'react';
import {
  View,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import MainStack from './src/navigation/MainStack';
import { initLanguage } from '@/lang/i18n';
import useAppStyles from '@/styles/appStyles';
import { getSavedLanguage } from '@/utils/languageStorage';

const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);

  const styles = useAppStyles();

  useEffect(() => {
    let isMounted = true;

    const initializeApp = async () => {
      try {
        const savedLang = await getSavedLanguage();

        await initLanguage();

        const normalizedSaved = savedLang
          ? savedLang.split('-')[0].trim().toLowerCase()
          : null;

        if (normalizedSaved) {
          const currentLanguage = (
            // Read current language after initialization
            require('@/lang/i18n').default.resolvedLanguage ||
            require('@/lang/i18n').default.language ||
            'hi'
          ).split('-')[0];

          if (currentLanguage !== normalizedSaved) {
            await require('@/lang/i18n').default.changeLanguage(
              normalizedSaved,
            );
          }
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('App initialization error:', error);
        }
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    };

    void initializeApp();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" />
      <MainStack />
    </NavigationContainer>
  );
};

export default App;
