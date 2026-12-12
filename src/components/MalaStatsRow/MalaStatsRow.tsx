import React, { memo } from 'react';
import { Text, View } from 'react-native';

interface MalaStatsRowProps {
    completedMalas: number;
    totalJap: number;
    completedMalasLabel: string;
    totalJapLabel: string;
    styles: Record<string, any>;
}

const MalaStatsRow: React.FC<MalaStatsRowProps> = ({
    completedMalas,
    totalJap,
    completedMalasLabel,
    totalJapLabel,
    styles,
}) => {
    return (
        <View style={styles.statsRow}>
            <View style={styles.statCard}>
                <Text style={styles.statValue}>{completedMalas}</Text>
                <Text style={styles.statLabel}>{completedMalasLabel}</Text>
            </View>

            <View style={styles.statCard}>
                <Text style={styles.statValue}>{totalJap}</Text>
                <Text style={styles.statLabel}>{totalJapLabel}</Text>
            </View>
        </View>
    );
};

export default memo(MalaStatsRow);