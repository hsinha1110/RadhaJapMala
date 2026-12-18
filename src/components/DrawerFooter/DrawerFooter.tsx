import React, { memo, useEffect, useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DrawerFooterProps } from '@/navigation/types';
import useDrawerStyles from '@/navigation/styles';

const DEFAULT_VERSION_TEXT = 'Version 1.0.0';
const DEFAULT_BLESSING = 'राधे राधे 🙏';

const DrawerFooter: React.FC<DrawerFooterProps> = ({
    palette,
    versionText = DEFAULT_VERSION_TEXT,
}) => {
    const { t, i18n } = useTranslation();
    const styles = useDrawerStyles(palette);

    const [activeLang, setActiveLang] = useState<string>(
        () => i18n.resolvedLanguage || i18n.language || 'hi',
    );

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n]);

    const blessingText = useMemo(
        () =>
            String(
                t('drawer.blessing', {
                    lng: activeLang,
                    defaultValue: DEFAULT_BLESSING,
                }),
            ),
        [t, activeLang],
    );

    return (
        <View style={styles.footerBox}>
            <View style={styles.footerTopRule} />
            <Text style={styles.footerBlessing} numberOfLines={1}>
                {blessingText}
            </Text>
            <Text style={styles.footerVersion} numberOfLines={1}>
                {versionText}
            </Text>
        </View>
    );
};

DrawerFooter.displayName = 'DrawerFooter';

export default memo(DrawerFooter);