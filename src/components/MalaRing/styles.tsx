import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

export const useMalaRingStyles = () => {
    return useMemo(
        () =>
            StyleSheet.create({
                wrapper: {
                    alignItems: 'center',
                    justifyContent: 'center',
                },
                ringContainer: {
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'visible',
                },
                svgOverflow: {
                    overflow: 'visible',
                },
                centerContent: {
                    position: 'absolute',
                    alignItems: 'center',
                    justifyContent: 'center',
                    maxWidth: scale(136),
                    paddingHorizontal: scale(6),
                },
                countNumber: {
                    fontFamily: FontFamily.InterBold || 'System',
                    fontSize: moderateScale(38),
                    lineHeight: moderateScale(44),
                    textAlign: 'center',
                    includeFontPadding: false,
                },
                targetText: {
                    fontSize: moderateScale(15),
                    lineHeight: moderateScale(20),
                    marginTop: verticalScale(2),
                    textAlign: 'center',
                    includeFontPadding: false,
                },
                hintText: {
                    fontSize: moderateScale(11),
                    lineHeight: moderateScale(16),
                    marginTop: verticalScale(4),
                    textAlign: 'center',
                    opacity: 0.85,
                    includeFontPadding: false,
                },
                floatingNaam: {
                    position: 'absolute',
                    top: -moderateScale(26),
                    fontFamily:
                        FontFamily.NotoSansDevanagariBold ||
                        FontFamily.InterBold ||
                        'System',
                    fontSize: moderateScale(15),
                    lineHeight: moderateScale(22),
                    textAlign: 'center',
                    includeFontPadding: false,
                },
                belowMantraText: {
                    fontSize: moderateScale(18),
                    lineHeight: moderateScale(25),
                    marginTop: verticalScale(10),
                    textAlign: 'center',
                    includeFontPadding: false,
                },
            }),
        [],
    );
};

export default useMalaRingStyles;