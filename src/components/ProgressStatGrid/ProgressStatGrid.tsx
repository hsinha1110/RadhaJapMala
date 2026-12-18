
import { memo } from 'react';
import { Text, View } from 'react-native';
import { commonColors } from '@/styles/colors';
import ProgressStatIcon from '@/components/ProgressStatIcon/ProgressStatIcon';
import type { ProgressStatGridProps } from '@/components/ProgressStatGrid/ProgressStatGridProps';

const ProgressStatGrid = ({
    items,
    styles,
}: ProgressStatGridProps) => {
    return (
        <View style={styles.grid}>
            {items.map((item, index) => (
                <View
                    key={`${item.icon}-${index}`}
                    style={styles.statCard}
                >
                    <View style={styles.statIconContainer}>
                        <ProgressStatIcon
                            name={item.icon}
                            size={20}
                            color={commonColors.secondary}
                        />
                    </View>

                    <View style={styles.statTextWrap}>
                        <Text
                            style={styles.statValue}
                            numberOfLines={1}
                        >
                            {item.value}
                        </Text>

                        <Text
                            style={styles.statLabel}
                            numberOfLines={1}
                        >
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
