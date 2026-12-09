
import React, { memo } from 'react';
import { View, Text } from 'react-native';
import { HomeScreenProps } from '@/navigation/types';
import AppHeader from '@/components/AppHeader/AppHeader';
import useHomeStyles from './styles';

const HomeScreen: React.FC<HomeScreenProps> = ({
  navigation,
}) => {
  const styles = useHomeStyles();

  return (
    <View style={styles.container}>
      <AppHeader
        title="राधे राधे"
        onMenuPress={() => navigation.openDrawer()}
        onSettingsPress={() => navigation.navigate('Settings')}
      />
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Welcome to Radha Naam Jaap</Text>
      </View>
    </View>
  );
};

export default memo(HomeScreen);
