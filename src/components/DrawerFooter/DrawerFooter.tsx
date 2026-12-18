import React, { memo, useEffect, useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DrawerFooterProps, normalizeLang } from '@/navigation/types';
import useDrawerStyles from '@/navigation/styles';

type DrawerFooterExtendedProps = DrawerFooterProps & {
    lang?: string;
};

const DEFAULT_VERSION_TEXT = 'Version 1.0.0';
const DEFAULT_BLESSING = 'राधे राधे 🙏';

const DrawerFooter: React.FC<DrawerFooterExtendedProps> = ({
    palette,
    versionText = DEFAULT_VERSION_TEXT,
    lang,
}) => {
    const { t, i18n } = useTranslation();

    const fallbackLang = useMemo(
        () =>
            normalizeLang(
                i18n.resolvedLanguage || i18n.language || 'hi',
            ),
        [i18n.resolvedLanguage, i18n.language],
    );

    const [activeLang, setActiveLang] = useState<string>(() =>
        normalizeLang(lang || fallbackLang),
    );

    useEffect(() => {
        const nextLang = normalizeLang(lang || fallbackLang);
        setActiveLang(prev => (prev === nextLang ? prev : nextLang));
    }, [lang, fallbackLang]);

    useEffect(() => {
        if (lang) return;

        const handleLangChange = (lng?: string) => {
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language || 'hi',
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n, lang]);

    const styles = useDrawerStyles(palette);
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
            <Text
                style={styles.footerBlessing}
                numberOfLines={1}
                allowFontScaling={false}
            >
                {blessingText}
            </Text>
            <Text
                style={styles.footerVersion}
                numberOfLines={1}
                allowFontScaling={false}
            >
                {versionText}
            </Text>
        </View>
    );
};

DrawerFooter.displayName = 'DrawerFooter';

export default memo(DrawerFooter);