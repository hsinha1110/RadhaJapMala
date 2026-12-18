import React, { memo, useMemo } from 'react';
import { Text, View } from 'react-native';
import { commonColors } from '@/styles/colors';
import ProgressStatIcon from '@/components/ProgressStatIcon/ProgressStatIcon';
import { ProgressStatGridProps } from './ProgressStatGridProps';

const ProgressStatGrid: React.FC<ProgressStatGridProps> = ({ items, styles }) => {
    const iconBoxStyle = useMemo(() => {
        const {
            fontSize: _fs,
            lineHeight: _lh,
            ...rest
        } = (styles.statIcon || {}) as Record<string, unknown>;
        return rest;
    }, [styles.statIcon]);

    return (
        <View style={styles.grid}>
            {items.map((item, idx) => (
                <View key={`${item.icon}-${idx}`} style={styles.statCard}>
                    <View style={iconBoxStyle as any}>
                        <ProgressStatIcon
                            name={item.icon}
                            size={20}
                            color={commonColors.secondary}
                        />
                    </View>
                    <View style={styles.statTextWrap}>
                        <Text style={styles.statValue} numberOfLines={1}>
                            {item.value}
                        </Text>
                        <Text style={styles.statLabel} numberOfLines={1}>
                            {item.label}
                        </Text>
                    </View>
                </View>
            ))}
        </View>
    );
};

ProgressStatGrid.displayName = 'ProgressStatGrid';

export default memo(ProgressStatGrid);