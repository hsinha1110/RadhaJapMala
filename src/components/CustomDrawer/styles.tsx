import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import {
    scale,
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

const useDrawerStyles = (palette: AppColors) => {
    return useMemo(
        () =>
            StyleSheet.create({
                safeArea: {
                    flex: 1,
                    backgroundColor: palette.white,
                },

                // Header
                headerWrapper: {
                    backgroundColor: palette.purple,
                },

                headerBox: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: scale(14),
                    paddingTop: verticalScale(16),
                    paddingBottom: verticalScale(18),
                    backgroundColor: palette.purple,
                },

                logoRing: {
                    width: scale(64),
                    height: scale(64),
                    borderRadius: scale(32),
                    borderWidth: 2,
                    borderColor: palette.secondary,
                    backgroundColor: palette.white,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                },

                logoImage: {
                    width: scale(58),
                    height: scale(58),
                },

                headerDivider: {
                    width: 1,
                    height: verticalScale(54),
                    backgroundColor: palette.whiteOpacity60,
                    marginHorizontal: scale(12),
                },

                headerTextCol: {
                    flex: 1,
                },

                headerTitle: {
                    fontSize: moderateScale(20),
                    fontWeight: '700',
                    color: palette.white,
                },

                headerSubtitle: {
                    marginTop: verticalScale(2),
                    fontSize: moderateScale(11.5),
                    fontWeight: '500',
                    color: palette.accent,
                },

                mottoRow: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: verticalScale(7),
                },

                mottoLine: {
                    flex: 1,
                    height: 1,
                    backgroundColor: palette.secondary,
                },

                mottoText: {
                    marginHorizontal: scale(6),
                    fontSize: moderateScale(11),
                    fontWeight: '600',
                    color: palette.secondary,
                },

                headerGoldTrim: {
                    height: verticalScale(4),
                    backgroundColor: palette.secondary,
                },

                // Menu Scroll
                scrollContent: {
                    flexGrow: 1,
                    paddingTop: verticalScale(16),
                    paddingHorizontal: scale(14),
                    paddingBottom: verticalScale(12),
                    backgroundColor: palette.white
                },

                sectionHeaderRow: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: verticalScale(12),
                    paddingHorizontal: scale(4),
                },

                sectionTitle: {
                    fontSize: moderateScale(15),
                    fontWeight: '700',
                    color: palette.primary,
                    marginRight: scale(10),
                },

                sectionLine: {
                    flex: 1,
                    height: 1,
                    backgroundColor: palette.gray200,
                },

                // Nav Items
                navItem: {
                    minHeight: verticalScale(48),
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: scale(14),
                    paddingVertical: verticalScale(10),
                    borderRadius: moderateScale(12),
                    backgroundColor: palette.transparent,
                    overflow: 'hidden',
                },

                navItemActive: {
                    backgroundColor: palette.accent,
                },

                navIcon: {
                    width: scale(26),
                    fontSize: moderateScale(19),
                    color: palette.primary,
                    textAlign: 'center',
                    marginRight: scale(14),
                },

                navIconActive: {
                    color: palette.primary,
                },

                navLabel: {
                    flex: 1,
                    fontSize: moderateScale(16),
                    fontWeight: '600',
                    color: palette.text,
                },

                navLabelActive: {
                    fontWeight: '700',
                    color: palette.primary,
                },

                activeRightBar: {
                    position: 'absolute',
                    right: 0,
                    top: verticalScale(8),
                    bottom: verticalScale(8),
                    width: scale(4),
                    borderRadius: scale(4),
                    backgroundColor: palette.primary,
                },

                itemDivider: {
                    height: 1,
                    backgroundColor: palette.gray200,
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
                    backgroundColor: palette.gray200,
                    marginBottom: verticalScale(12),
                },

                footerBlessing: {
                    fontSize: moderateScale(16),
                    fontWeight: '700',
                    color: palette.primary,
                },

                footerVersion: {
                    marginTop: verticalScale(4),
                    fontSize: moderateScale(12),
                    fontWeight: '500',
                    color: palette.textSecondary,
                },

                // Drawer & Scene
                sceneStyle: {
                    backgroundColor: palette.white,
                },

                drawerStyle: {
                    width: scale(295),
                    backgroundColor: palette.white,
                },
            }),
        [palette],
    );
};

export default useDrawerStyles;