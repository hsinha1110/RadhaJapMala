import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import {
    scale,
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

const useDrawerStyles = (
    palette: AppColors,
    topInset: number = 0,
    curveHeight: number = 22,
) => {
    return useMemo(() => {
        const isDarkSurface =
            palette.background === '#211A18' ||
            palette.background === '#1A0926';

        const activePillBg = isDarkSurface ? palette.accent : '#F2D5EC';
        const activePlumColor = isDarkSurface ? palette.secondary : '#580259';
        const inactiveLabelColor = isDarkSurface ? palette.text : '#2A182D';

        return StyleSheet.create({
            safeArea: {
                flex: 1,
                backgroundColor: palette.background,
            },

            // Curved LinearGradient Header
            headerWrapper: {
                position: 'relative',
                backgroundColor: 'transparent',
                paddingBottom: curveHeight + verticalScale(6),
            },

            headerBox: {
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: scale(14),
                paddingTop: topInset + verticalScale(12),
                paddingBottom: verticalScale(12),
            },

            logoRing: {
                width: scale(66),
                height: scale(66),
                borderRadius: scale(33),
                borderWidth: 2,
                borderColor: palette.secondary,
                backgroundColor: palette.white,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            },

            logoImage: {
                width: scale(50),
                height: scale(50),
            },

            headerDivider: {
                width: 1,
                height: verticalScale(56),
                backgroundColor: 'rgba(255, 255, 255, 0.32)',
                marginHorizontal: scale(12),
            },

            headerTextCol: {
                flex: 1,
            },

            headerTitle: {
                fontSize: moderateScale(21),
                fontWeight: '700',
                color: palette.white,
            },

            headerSubtitle: {
                marginTop: verticalScale(2),
                fontSize: moderateScale(12),
                fontWeight: '500',
                color: '#F5E6FA',
            },

            mottoRow: {
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: verticalScale(7),
            },

            mottoLine: {
                flex: 1,
                height: 1,
                backgroundColor: 'rgba(247, 215, 116, 0.72)',
            },

            mottoText: {
                marginHorizontal: scale(6),
                fontSize: moderateScale(11.5),
                fontWeight: '600',
                color: '#F7D774',
            },

            // Menu Scroll
            scrollContent: {
                flexGrow: 1,
                paddingTop: verticalScale(10),
                paddingHorizontal: scale(14),
                paddingBottom: verticalScale(12),
            },

            sectionHeaderRow: {
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: verticalScale(12),
                paddingHorizontal: scale(4),
            },

            sectionTitle: {
                fontSize: moderateScale(15.5),
                fontWeight: '700',
                color: activePlumColor,
                marginRight: scale(10),
            },

            sectionLine: {
                flex: 1,
                height: 1,
                backgroundColor: isDarkSurface ? palette.gray200 : '#E8D5E4',
            },

            // Nav Items
            navItem: {
                minHeight: verticalScale(50),
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: scale(14),
                paddingVertical: verticalScale(10),
                borderRadius: moderateScale(12),
                backgroundColor: 'transparent',
                overflow: 'hidden',
            },

            navItemActive: {
                backgroundColor: activePillBg,
            },

            navIcon: {
                width: scale(26),
                fontSize: moderateScale(19),
                color: activePlumColor,
                textAlign: 'center',
                marginRight: scale(14),
            },

            navIconActive: {
                color: activePlumColor,
            },

            navLabel: {
                flex: 1,
                fontSize: moderateScale(16),
                fontWeight: '600',
                color: inactiveLabelColor,
            },

            navLabelActive: {
                fontWeight: '700',
                color: activePlumColor,
            },

            activeRightBar: {
                position: 'absolute',
                right: 0,
                top: verticalScale(7),
                bottom: verticalScale(7),
                width: scale(4.5),
                borderRadius: scale(4),
                backgroundColor: activePlumColor,
            },

            itemDivider: {
                height: 1,
                backgroundColor: isDarkSurface ? palette.gray200 : '#EFE2EC',
                marginHorizontal: scale(6),
                marginVertical: verticalScale(4),
            },

            // Footer
            footerBox: {
                paddingHorizontal: scale(20),
                paddingTop: verticalScale(6),
                paddingBottom: verticalScale(18),
                alignItems: 'center',
                backgroundColor: palette.background,
            },

            footerTopRule: {
                width: '82%',
                height: 1,
                backgroundColor: isDarkSurface ? palette.gray200 : '#E5D3E1',
                marginBottom: verticalScale(12),
            },

            footerBlessing: {
                fontSize: moderateScale(16),
                fontWeight: '700',
                color: activePlumColor,
            },

            footerVersion: {
                marginTop: verticalScale(4),
                fontSize: moderateScale(12),
                fontWeight: '500',
                color: palette.textSecondary,
            },

            // Drawer & Scene
            sceneStyle: {
                backgroundColor: palette.background,
            },

            drawerStyle: {
                width: scale(295),
                backgroundColor: palette.background,
            },
        });
    }, [palette, topInset, curveHeight]);
};

export default useDrawerStyles;