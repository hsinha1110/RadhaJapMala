
import React, { memo } from 'react';
import { Text, View } from 'react-native';

import { MalaStatsRowProps } from '@/components/MalaStatsRow/MalaStatsRowProps';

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
                <Text
                    style={styles.statValue}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {completedMalas}
                </Text>

                <Text
                    style={styles.statLabel}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {completedMalasLabel}
                </Text>
            </View>

            <View style={styles.statCard}>
                <Text
                    style={styles.statValue}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {totalJap}
                </Text>

                <Text
                    style={styles.statLabel}
                    numberOfLines={1}
                    allowFontScaling={false}
                >
                    {totalJapLabel}
                </Text>
            </View>
        </View>
    );
};

MalaStatsRow.displayName = 'MalaStatsRow';

export default memo(MalaStatsRow);
