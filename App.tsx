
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

const App = () => {
  const [isReady, setIsReady] = useState(false);
  const styles = useAppStyles();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initLanguage();
      } catch (error) {
        console.log('App initialization error:', error);
      } finally {
        setIsReady(true);
      }
    };

    initializeApp();
  }, []);

  if (!isReady) {
    return (
      <View
        style={styles.container}
      >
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
