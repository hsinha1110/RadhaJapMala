import React, { memo } from 'react';
import { View, Text, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ICONS } from '@/assets/icons';
import { scale, verticalScale } from '@/styles/scaling';
import { DrawerHeaderBannerProps } from '@/navigation/types';
import useDrawerStyles from '@/navigation/styles';
import CurvedHeaderArt from '@/components/CustomHeaderArt/CustomHeaderArt';

const DrawerHeaderBanner: React.FC<DrawerHeaderBannerProps> = ({
    palette,
    topInset,
    curveHeight,
}) => {
    const { t } = useTranslation();
    const drawerWidth = scale(295);
    const headerContentHeight = topInset + verticalScale(106);
    const styles = useDrawerStyles(palette, topInset, curveHeight);

    return (
        <View style={styles.headerWrapper}>
            <CurvedHeaderArt
                width={drawerWidth}
                contentHeight={headerContentHeight}
                curveHeight={curveHeight}
                gradientId="drawerHeaderGrad"
                goldGradientId="drawerGoldWaveGrad"
            />
            <View style={styles.headerBox}>
                <View style={styles.logoRing}>
                    <Image
                        source={ICONS.onboarding}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </View>
                <View style={styles.headerDivider} />
                <View style={styles.headerTextCol}>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {t('drawer.title', { defaultValue: 'राधा नाम जप' })}
                    </Text>
                    <Text style={styles.headerSubtitle} numberOfLines={1}>
                        {t('drawer.subtitle', {
                            defaultValue: 'Radha Naam Jap Counter',
                        })}
                    </Text>
                    <View style={styles.mottoRow}>
                        <View style={styles.mottoLine} />
                        <Text style={styles.mottoText} numberOfLines={1}>
                            {t('drawer.motto', {
                                defaultValue: '|| राधे राधे ||',
                            })}
                        </Text>
                        <View style={styles.mottoLine} />
                    </View>
                </View>
            </View>
        </View>
    );
};

export default memo(DrawerHeaderBanner);