import React, { memo, useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import { JapStatsRowProps, normalizeLang } from '@/navigation/types';

type JapStatsRowExtendedProps = JapStatsRowProps & {
    lang?: string;
};

const DEFAULT_COUNTS_LABEL = 'काउंट्स';
const DEFAULT_ROUNDS_LABEL = 'माला';
const DEFAULT_TOTAL_MALAS_LABEL = 'कुल माला';

const JapStatsRow: React.FC<JapStatsRowExtendedProps> = ({
    palette,
    language: controlledLanguage,
    lang,
    count,
    completedRounds,
    totalMalas,
}) => {
    const { t, i18n } = useTranslation();

    const explicitLang = lang ?? controlledLanguage;

    const fallbackLang = useMemo(
        () =>
            normalizeLang(
                i18n.resolvedLanguage || i18n.language || 'hi',
            ),
        [i18n.resolvedLanguage, i18n.language],
    );

    const [activeLang, setActiveLang] = useState<string>(() =>
        normalizeLang(explicitLang || fallbackLang),
    );

    useEffect(() => {
        const nextLang = normalizeLang(explicitLang || fallbackLang);
        setActiveLang(prev => (prev === nextLang ? prev : nextLang));
    }, [explicitLang, fallbackLang]);

    useEffect(() => {
        if (explicitLang) return;

        const handleLanguageChanged = (lng?: string) => {
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language || 'hi',
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLanguageChanged);
        return () => {
            i18n.off('languageChanged', handleLanguageChanged);
        };
    }, [explicitLang, i18n]);

    const styles = useJapCounterStyles(palette, activeLang);

    const { countsLabel, roundsLabel, totalMalasLabel } = useMemo(
        () => ({
            countsLabel: String(
                t('japCounter.counts', {
                    lng: activeLang,
                    defaultValue: DEFAULT_COUNTS_LABEL,
                }),
            ),
            roundsLabel: String(
                t('japCounter.rounds', {
                    lng: activeLang,
                    defaultValue: DEFAULT_ROUNDS_LABEL,
                }),
            ),
            totalMalasLabel: String(
                t('japCounter.totalMalas', {
                    lng: activeLang,
                    defaultValue: DEFAULT_TOTAL_MALAS_LABEL,
                }),
            ),
        }),
        [t, activeLang],
    );

    return (
        <View style={styles.statsRow}>
            <View style={styles.statCard}>
                <Text
                    style={styles.statValue}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {count}
                </Text>
                <Text
                    style={styles.statLabel}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {countsLabel}
                </Text>
            </View>

            <View style={styles.statCard}>
                <Text
                    style={styles.statValue}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {completedRounds}
                </Text>
                <Text
                    style={styles.statLabel}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {roundsLabel}
                </Text>
            </View>

            <View style={styles.statCard}>
                <Text
                    style={styles.statValue}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {totalMalas}
                </Text>
                <Text
                    style={styles.statLabel}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {totalMalasLabel}
                </Text>
            </View>
        </View>
    );
};

JapStatsRow.displayName = 'JapStatsRow';

export default memo(JapStatsRow);