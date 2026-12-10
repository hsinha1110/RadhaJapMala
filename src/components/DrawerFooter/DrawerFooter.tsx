import React, { memo } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DrawerFooterProps } from '@/navigation/types';
import useDrawerStyles from '@/navigation/styles';

const DrawerFooter: React.FC<DrawerFooterProps> = ({
    palette,
    versionText = 'Version 1.0.0',
}) => {
    const { t } = useTranslation();
    const styles = useDrawerStyles(palette);

    return (
        <View style={styles.footerBox}>
            <View style={styles.footerTopRule} />
            <Text style={styles.footerBlessing}>
                {t('drawer.blessing', { defaultValue: 'राधे राधे 🙏' })}
            </Text>
            <Text style={styles.footerVersion}>{versionText}</Text>
        </View>
    );
};

export default memo(DrawerFooter);