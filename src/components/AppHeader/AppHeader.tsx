
import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {
    Bars3Icon,
    Cog6ToothIcon,
} from 'react-native-heroicons/outline';
import { useTranslation } from 'react-i18next';

import { AppHeaderProps } from '@/navigation/types';
import useAppHeaderStyles from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { commonColors } from '@/styles/colors';
const AppHeader: React.FC<AppHeaderProps> = ({
    title = 'राधे राधे',
    onMenuPress,
    onSettingsPress,
}) => {
    const { i18n } = useTranslation();
    const selectedLanguage = i18n.language;

    const styles = useAppHeaderStyles(
        false,
        'light',
        selectedLanguage,
    );

    return (
        <SafeAreaView>
            <View style={styles.container}>
                {/* Left Menu Icon */}
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={onMenuPress}
                    activeOpacity={0.7}>
                    <Bars3Icon size={26} color={commonColors.purple} />
                </TouchableOpacity>

                {/* Center Title */}
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>{title}</Text>
                </View>

                {/* Right Settings Icon */}
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={onSettingsPress}
                    activeOpacity={0.7}>
                    <Cog6ToothIcon size={26} color={commonColors.purple} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default memo(AppHeader);
