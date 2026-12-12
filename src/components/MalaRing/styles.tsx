import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, verticalScale } from '@/styles/scaling';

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
                centerContent: {
                    position: 'absolute',
                    alignItems: 'center',
                    justifyContent: 'center',
                },
                countNumber: {
                    fontSize: moderateScale(38),
                    lineHeight: moderateScale(44),
                    includeFontPadding: false,
                },
                targetText: {
                    fontSize: moderateScale(15),
                    lineHeight: moderateScale(20),
                    marginTop: verticalScale(2),
                },
                hintText: {
                    fontSize: moderateScale(11),
                    marginTop: verticalScale(4),
                    opacity: 0.85,
                },
                floatingNaam: {
                    position: 'absolute',
                    top: -moderateScale(26),
                    fontFamily: FontFamily.NotoSansDevanagariBold,
                    fontSize: moderateScale(15),
                },
                belowMantraText: {
                    fontSize: moderateScale(18),
                    lineHeight: moderateScale(25),
                    marginTop: verticalScale(10),
                    textAlign: 'center',
                },
            }),
        [],
    );
};

export default useMalaRingStyles;