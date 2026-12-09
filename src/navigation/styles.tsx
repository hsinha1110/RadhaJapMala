
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Colors } from '@/styles/colors';

import {
    scale,
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

type PaletteType = typeof Colors.light | typeof Colors.dark;

const useDrawerStyles = (palette: PaletteType) => {
    return useMemo(
        () =>
            StyleSheet.create({
                // Main container
                safeArea: {
                    flex: 1,
                    backgroundColor: palette.white,
                },

                // Drawer header
                headerBox: {
                    paddingHorizontal: scale(20),
                    paddingVertical: verticalScale(24),
                    backgroundColor: palette.white,
                    borderBottomWidth: 1,
                    borderBottomColor: palette.gray200,
                },

                appTitle: {
                    fontSize: moderateScale(22),
                    fontWeight: '700',
                    color: palette.primary,
                },

                appSubtitle: {
                    marginTop: verticalScale(5),
                    fontSize: moderateScale(12),
                    fontWeight: '400',
                    color: palette.iconSecondary,
                },

                // Drawer scroll content
                scrollContent: {
                    flexGrow: 1,
                    paddingTop: verticalScale(18),
                    paddingHorizontal: scale(14),
                },

                // Navigation item
                navItem: {
                    minHeight: verticalScale(48),
                    paddingVertical: verticalScale(12),
                    paddingHorizontal: scale(16),
                    marginBottom: verticalScale(8),
                    borderRadius: moderateScale(10),
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: 'transparent',
                },

                // Active navigation item
                navItemActive: {
                    backgroundColor: palette.accent,
                },

                // Navigation label
                navLabel: {
                    fontSize: moderateScale(15),
                    fontWeight: '500',
                    color: palette.text,
                },

                navLabelActive: {
                    fontWeight: '700',
                    color: palette.primary,
                },

                // Divider
                divider: {
                    height: 1,
                    backgroundColor: palette.gray200,
                    marginTop: verticalScale(12),
                    marginBottom: verticalScale(10),
                    marginHorizontal: scale(4),
                },

                // Drawer footer
                footerBox: {
                    paddingHorizontal: scale(20),
                    paddingVertical: verticalScale(16),
                    backgroundColor: palette.white,
                    borderTopWidth: 1,
                    borderTopColor: palette.gray200,
                },

                footerText: {
                    fontSize: moderateScale(12),
                    fontWeight: '500',
                    color: palette.iconSecondary,
                    textAlign: 'center',
                },

                // Drawer screen background
                sceneStyle: {
                    backgroundColor: palette.white,
                },

                // Drawer width and background
                drawerStyle: {
                    width: scale(280),
                    backgroundColor: palette.white,
                },
            }),
        [palette],
    );
};

export default useDrawerStyles;
