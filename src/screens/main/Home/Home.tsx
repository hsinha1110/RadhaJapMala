
import React, { memo } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { HomeScreenProps } from '@/navigation/types';
import AppHeader from '@/components/AppHeader/AppHeader';
import useHomeStyles from './styles';

const HomeScreen: React.FC<HomeScreenProps> = ({
  navigation,
}) => {
  const { t, i18n } = useTranslation();
  const language =
    i18n.resolvedLanguage || i18n.language || 'hi';
  const styles = useHomeStyles(language);

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('home.headerTitle')}
        onMenuPress={() => navigation.openDrawer()}
        onSettingsPress={() => navigation.navigate('Settings')}
      />
    </View>
  );
};

export default memo(HomeScreen);
