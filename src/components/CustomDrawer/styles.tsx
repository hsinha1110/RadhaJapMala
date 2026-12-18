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
                    backgroundColor: palette.purple,
                },

                // Header
                headerWrapper: {
                    backgroundColor: palette.purple,
                },

                headerBox: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: scale(12),
                    paddingTop: verticalScale(10),
                    paddingBottom: verticalScale(12),
                    backgroundColor: palette.purple,
                },

                logoRing: {
                    width: scale(52),
                    height: scale(52),
                    borderRadius: scale(26),
                    borderWidth: 2,
                    borderColor: palette.secondary,
                    backgroundColor: palette.white,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                },

                logoImage: {
                    width: scale(46),
                    height: scale(46),
                },

                headerDivider: {
                    width: 1,
                    height: verticalScale(44),
                    backgroundColor: palette.whiteOpacity60,
                    marginHorizontal: scale(10),
                },

                headerTextCol: {
                    flex: 1,
                },

                headerTitle: {
                    fontSize: moderateScale(18),
                    fontWeight: '700',
                    color: palette.white,
                    includeFontPadding: false,
                },

                headerSubtitle: {
                    marginTop: verticalScale(1),
                    fontSize: moderateScale(11),
                    fontWeight: '500',
                    color: palette.accent,
                    includeFontPadding: false,
                },

                mottoRow: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: verticalScale(4),
                },

                mottoLine: {
                    flex: 1,
                    height: 1,
                    backgroundColor: palette.secondary,
                },

                mottoText: {
                    marginHorizontal: scale(6),
                    fontSize: moderateScale(10.5),
                    fontWeight: '600',
                    color: palette.secondary,
                    includeFontPadding: false,
                },

                headerGoldTrim: {
                    height: verticalScale(3),
                    backgroundColor: palette.secondary,
                },

                // Menu Scroll
                scrollContent: {
                    flexGrow: 1,
                    paddingTop: verticalScale(8),
                    paddingHorizontal: scale(12),
                    paddingBottom: verticalScale(6),
                    backgroundColor: palette.white,
                },

                sectionHeaderRow: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: verticalScale(6),
                    paddingHorizontal: scale(4),
                },

                sectionTitle: {
                    fontSize: moderateScale(14),
                    fontWeight: '700',
                    color: palette.primary,
                    marginRight: scale(8),
                    includeFontPadding: false,
                },

                sectionLine: {
                    flex: 1,
                    height: 1,
                    backgroundColor: palette.gray200,
                },

                // Nav Items
                navItem: {
                    minHeight: verticalScale(28),
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: verticalScale(2),
                    paddingHorizontal: scale(10),
                    borderRadius: moderateScale(8),
                    backgroundColor: palette.transparent,
                    overflow: 'hidden',
                },

                navItemActive: {
                    backgroundColor: palette.accent,
                },

                navIcon: {
                    width: scale(20),
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: scale(10),
                },

                navLabel: {
                    flex: 1,
                    fontSize: moderateScale(14),
                    fontWeight: '600',
                    color: palette.text,
                    includeFontPadding: false,
                },

                navLabelActive: {
                    fontWeight: '700',
                    color: palette.primary,
                },

                activeRightBar: {
                    position: 'absolute',
                    right: 0,
                    top: verticalScale(4),
                    bottom: verticalScale(4),
                    width: scale(3),
                    borderRadius: scale(4),
                    backgroundColor: palette.primary,
                },

                itemDivider: {
                    height: 1,
                    backgroundColor: palette.gray200,
                    marginHorizontal: scale(6),
                    marginVertical: 0,
                },

                // Footer
                footerBox: {
                    paddingHorizontal: scale(16),
                    paddingTop: verticalScale(4),
                    paddingBottom: verticalScale(10),
                    alignItems: 'center',
                    backgroundColor: palette.background,
                },

                footerTopRule: {
                    width: '82%',
                    height: 1,
                    backgroundColor: palette.gray200,
                    marginBottom: verticalScale(8),
                },

                footerBlessing: {
                    fontSize: moderateScale(14.5),
                    fontWeight: '700',
                    color: palette.primary,
                    includeFontPadding: false,
                },

                footerVersion: {
                    marginTop: verticalScale(2),
                    fontSize: moderateScale(11),
                    fontWeight: '500',
                    color: palette.textSecondary,
                    includeFontPadding: false,
                },

                // Drawer & Scene
                sceneStyle: {
                    backgroundColor: palette.white,
                },

                drawerStyle: {
                    width: scale(290),
                    backgroundColor: palette.white,
                },
            }),
        [palette],
    );
};

export default useDrawerStyles;