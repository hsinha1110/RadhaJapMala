import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useJapCounterStyles from '@/screens/main/JapCounter/styles';
import { JapStatsRowProps } from '@/navigation/types';

const JapStatsRow: React.FC<JapStatsRowProps> = ({
    palette,
    language,
    count,
    completedRounds,
    totalMalas,
}) => {
    const { t } = useTranslation();
    const styles = useJapCounterStyles(palette, language);

    return (
        <View style={styles.statsRow}>
            <View style={styles.statCard}>
                <Text style={styles.statValue}>{count}</Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                    {t('japCounter.counts', { defaultValue: 'काउंट्स' })}
                </Text>
            </View>

            <View style={styles.statCard}>
                <Text style={styles.statValue}>{completedRounds}</Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                    {t('japCounter.rounds', { defaultValue: 'माला' })}
                </Text>
            </View>

            <View style={styles.statCard}>
                <Text style={styles.statValue}>{totalMalas}</Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                    {t('japCounter.totalMalas', { defaultValue: 'कुल माला' })}
                </Text>
            </View>
        </View>
    );
};

export default memo(JapStatsRow);