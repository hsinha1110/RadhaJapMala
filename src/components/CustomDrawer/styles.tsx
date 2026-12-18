
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';

import {
    scale,
    verticalScale,
    moderateScale,
} from '@/styles/scaling';

// Precomputed dimensions
const HEADER_PADDING_H = scale(12);
const HEADER_PADDING_TOP = verticalScale(10);
const HEADER_PADDING_BOTTOM = verticalScale(12);

const LOGO_SIZE = scale(52);
const LOGO_RADIUS = scale(26);
const LOGO_IMAGE_SIZE = scale(46);

const HEADER_DIVIDER_HEIGHT = verticalScale(44);
const HEADER_DIVIDER_MARGIN = scale(10);

const HEADER_TITLE_SIZE = moderateScale(18);
const HEADER_SUBTITLE_SIZE = moderateScale(11);
const HEADER_SUBTITLE_MARGIN = verticalScale(1);

const MOTTO_MARGIN_TOP = verticalScale(4);
const MOTTO_TEXT_MARGIN = scale(6);
const MOTTO_TEXT_SIZE = moderateScale(10.5);

const HEADER_TRIM_HEIGHT = verticalScale(3);

const SCROLL_PADDING_TOP = verticalScale(8);
const SCROLL_PADDING_H = scale(12);
const SCROLL_PADDING_BOTTOM = verticalScale(6);

const SECTION_MARGIN_BOTTOM = verticalScale(6);
const SECTION_PADDING_H = scale(4);
const SECTION_TITLE_SIZE = moderateScale(14);
const SECTION_TITLE_MARGIN = scale(8);

const NAV_ITEM_MIN_HEIGHT = verticalScale(28);
const NAV_ITEM_PADDING_V = verticalScale(2);
const NAV_ITEM_PADDING_H = scale(10);
const NAV_ITEM_RADIUS = moderateScale(8);

const NAV_ICON_WIDTH = scale(20);
const NAV_ICON_MARGIN = scale(10);

const NAV_LABEL_SIZE = moderateScale(14);

const ACTIVE_BAR_TOP = verticalScale(4);
const ACTIVE_BAR_WIDTH = scale(3);
const ACTIVE_BAR_RADIUS = scale(4);

const ITEM_DIVIDER_MARGIN = scale(6);

const FOOTER_PADDING_H = scale(16);
const FOOTER_PADDING_TOP = verticalScale(4);
const FOOTER_PADDING_BOTTOM = verticalScale(10);
const FOOTER_RULE_MARGIN_BOTTOM = verticalScale(8);

const FOOTER_BLESSING_SIZE = moderateScale(14.5);
const FOOTER_VERSION_MARGIN_TOP = verticalScale(2);
const FOOTER_VERSION_SIZE = moderateScale(11);

const DRAWER_WIDTH = scale(290);

const DRAWER_WHITE = '#FFFFFF';

const useDrawerStyles = (palette: AppColors) => {
    return useMemo(
        () =>
            StyleSheet.create({
                safeArea: {
                    flex: 1,
                    backgroundColor: DRAWER_WHITE,
                },

                // Header
                headerWrapper: {
                    backgroundColor: palette.purple,
                },

                headerBox: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: HEADER_PADDING_H,
                    paddingTop: HEADER_PADDING_TOP,
                    paddingBottom: HEADER_PADDING_BOTTOM,
                    backgroundColor: palette.purple,
                },

                logoRing: {
                    width: LOGO_SIZE,
                    height: LOGO_SIZE,
                    borderRadius: LOGO_RADIUS,
                    borderWidth: 2,
                    borderColor: palette.secondary,
                    backgroundColor: DRAWER_WHITE,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                },

                logoImage: {
                    width: LOGO_IMAGE_SIZE,
                    height: LOGO_IMAGE_SIZE,
                },

                headerDivider: {
                    width: 1,
                    height: HEADER_DIVIDER_HEIGHT,
                    backgroundColor: palette.whiteOpacity60,
                    marginHorizontal: HEADER_DIVIDER_MARGIN,
                },

                headerTextCol: {
                    flex: 1,
                },

                headerTitle: {
                    fontSize: HEADER_TITLE_SIZE,
                    fontWeight: '700',
                    color: palette.white,
                    includeFontPadding: false,
                },

                headerSubtitle: {
                    marginTop: HEADER_SUBTITLE_MARGIN,
                    fontSize: HEADER_SUBTITLE_SIZE,
                    fontWeight: '500',
                    color: palette.accent,
                    includeFontPadding: false,
                },

                mottoRow: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: MOTTO_MARGIN_TOP,
                },

                mottoLine: {
                    flex: 1,
                    height: 1,
                    backgroundColor: palette.secondary,
                },

                mottoText: {
                    marginHorizontal: MOTTO_TEXT_MARGIN,
                    fontSize: MOTTO_TEXT_SIZE,
                    fontWeight: '600',
                    color: palette.secondary,
                    includeFontPadding: false,
                },

                headerGoldTrim: {
                    height: HEADER_TRIM_HEIGHT,
                    backgroundColor: palette.secondary,
                },

                // Menu Scroll
                scrollContent: {
                    flexGrow: 1,
                    paddingTop: SCROLL_PADDING_TOP,
                    paddingHorizontal: SCROLL_PADDING_H,
                    paddingBottom: SCROLL_PADDING_BOTTOM,
                    backgroundColor: DRAWER_WHITE,
                },

                sectionHeaderRow: {
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: SECTION_MARGIN_BOTTOM,
                    paddingHorizontal: SECTION_PADDING_H,
                    backgroundColor: DRAWER_WHITE,
                },

                sectionTitle: {
                    fontSize: SECTION_TITLE_SIZE,
                    fontWeight: '700',
                    color: palette.primary,
                    marginRight: SECTION_TITLE_MARGIN,
                    includeFontPadding: false,
                },

                sectionLine: {
                    flex: 1,
                    height: 1,
                    backgroundColor: palette.gray200,
                },

                // Navigation Items
                navItem: {
                    minHeight: NAV_ITEM_MIN_HEIGHT,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: NAV_ITEM_PADDING_V,
                    paddingHorizontal: NAV_ITEM_PADDING_H,
                    borderRadius: NAV_ITEM_RADIUS,
                    backgroundColor: DRAWER_WHITE,
                    overflow: 'hidden',
                },

                navItemActive: {
                    backgroundColor: palette.accent,
                },

                navIcon: {
                    width: NAV_ICON_WIDTH,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: NAV_ICON_MARGIN,
                },

                navLabel: {
                    flex: 1,
                    fontSize: NAV_LABEL_SIZE,
                    fontWeight: '600',
                    color: '#292929',
                    includeFontPadding: false,
                },

                navLabelActive: {
                    fontWeight: '700',
                    color: palette.primary,
                },

                activeRightBar: {
                    position: 'absolute',
                    right: 0,
                    top: ACTIVE_BAR_TOP,
                    bottom: ACTIVE_BAR_TOP,
                    width: ACTIVE_BAR_WIDTH,
                    borderRadius: ACTIVE_BAR_RADIUS,
                    backgroundColor: palette.primary,
                },

                itemDivider: {
                    height: 1,
                    backgroundColor: palette.gray200,
                    marginHorizontal: ITEM_DIVIDER_MARGIN,
                    marginVertical: 0,
                },

                // Footer
                footerBox: {
                    paddingHorizontal: FOOTER_PADDING_H,
                    paddingTop: FOOTER_PADDING_TOP,
                    paddingBottom: FOOTER_PADDING_BOTTOM,
                    alignItems: 'center',
                    backgroundColor: DRAWER_WHITE,
                },

                footerTopRule: {
                    width: '82%',
                    height: 1,
                    backgroundColor: palette.gray200,
                    marginBottom: FOOTER_RULE_MARGIN_BOTTOM,
                },

                footerBlessing: {
                    fontSize: FOOTER_BLESSING_SIZE,
                    fontWeight: '700',
                    color: palette.primary,
                    includeFontPadding: false,
                },

                footerVersion: {
                    marginTop: FOOTER_VERSION_MARGIN_TOP,
                    fontSize: FOOTER_VERSION_SIZE,
                    fontWeight: '500',
                    color: palette.textSecondary,
                    includeFontPadding: false,
                },

                // Drawer & Scene
                sceneStyle: {
                    backgroundColor: DRAWER_WHITE,
                },

                drawerStyle: {
                    width: DRAWER_WIDTH,
                    backgroundColor: DRAWER_WHITE,
                },
            }),
        [palette],
    );
};

export default useDrawerStyles;
