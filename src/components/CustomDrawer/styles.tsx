import { useMemo } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

import { Colors, ThemeType } from '@/styles/colors';
import { scale, verticalScale, moderateScale } from '@/styles/scaling';

const useDrawerStyles = () => {
    const colorScheme = useColorScheme();
    const theme: ThemeType = colorScheme === 'dark' ? 'dark' : 'light';
    const palette = Colors[theme] ?? Colors.light;

    return useMemo(() => {
        const styles = StyleSheet.create({
            safeArea: {
                flex: 1,
                backgroundColor: palette.white,
            },
            header: {
                paddingHorizontal: scale(18),
                paddingVertical: verticalScale(20),
                borderBottomWidth: 1,
                borderBottomColor: palette.accent,
                backgroundColor: palette.white,
            },
            brandTitle: {
                fontSize: moderateScale(20),
                fontWeight: '700',
                color: palette.primary,
            },
            brandSubtitle: {
                marginTop: verticalScale(4),
                fontSize: moderateScale(12),
                color: palette.iconSecondary,
            },
            scrollContent: {
                paddingTop: verticalScale(12),
                paddingHorizontal: scale(12),
            },
            item: {
                paddingVertical: verticalScale(12),
                paddingHorizontal: scale(14),
                borderRadius: moderateScale(10),
                marginBottom: verticalScale(6),
                flexDirection: 'row',
                alignItems: 'center',
            },
            itemActive: {
                backgroundColor: palette.secondary,
            },
            itemLabel: {
                fontSize: moderateScale(15),
                fontWeight: '500',
                color: palette.text,
            },
            itemLabelActive: {
                fontWeight: '700',
                color: palette.primary,
            },
            divider: {
                height: 1,
                backgroundColor: palette.primary,
                marginVertical: verticalScale(10),
                marginHorizontal: scale(4),
            },
            footer: {
                paddingHorizontal: scale(18),
                paddingVertical: verticalScale(14),
                borderTopWidth: 1,
                borderTopColor: palette.primary,
                backgroundColor: palette.white,
            },
            footerText: {
                fontSize: moderateScale(12),
                color: palette.iconSecondary,
                textAlign: 'center',
            },
        });

        const navigatorOptions = {
            headerShown: false,
            sceneStyle: {
                backgroundColor: palette.white,
            },
            drawerStyle: {
                backgroundColor: palette.white,
                width: scale(270),
            },
        };

        const safeAreaEdges = ['top', 'left', 'bottom'] as const;

        return {
            styles,
            navigatorOptions,
            safeAreaEdges,
        };
    }, [palette]);
};

export default useDrawerStyles;