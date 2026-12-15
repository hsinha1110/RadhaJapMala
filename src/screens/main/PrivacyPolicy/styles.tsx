import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { AppColors } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale, scale, verticalScale } from '@/styles/scaling';

const INDIC_LANGUAGES = ['hi', 'mr', 'gu', 'ta', 'bn'];

const resolveBoldFont = (baseLang: string) => {
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariBold;
        case 'ta':
            return FontFamily.NotoSansTamilBold;
        case 'gu':
            return FontFamily.NotoSansGujaratiBold;
        case 'bn':
            return FontFamily.NotoSansBengaliBold;
        case 'en':
        default:
            return FontFamily.InterBold;
    }
};

const resolveRegularFont = (baseLang: string) => {
    switch (baseLang) {
        case 'hi':
        case 'mr':
            return FontFamily.NotoSansDevanagariRegular;
        case 'ta':
            return FontFamily.NotoSansTamilRegular;
        case 'gu':
            return FontFamily.NotoSansGujaratiRegular;
        case 'bn':
            return FontFamily.NotoSansBengaliRegular;
        case 'en':
        default:
            return FontFamily.InterRegular;
    }
};

export const usePrivacyPolicyStyles = (palette: AppColors, language: string) => {
    return useMemo(() => {
        const baseLang = (language || 'hi').split('-')[0];
        const isIndic = INDIC_LANGUAGES.includes(baseLang);
        const boldFont = resolveBoldFont(baseLang);
        const regularFont = resolveRegularFont(baseLang);

        return StyleSheet.create({
            container: {
                flex: 1,
                backgroundColor: palette.background,
            },
            scrollView: {
                flex: 1,
                backgroundColor: palette.background,
            },
            content: {
                flexGrow: 1,
                paddingHorizontal: scale(16),
                paddingTop: verticalScale(16),
                paddingBottom: verticalScale(32),
            },
            card: {
                backgroundColor: palette.cardBg,
                borderRadius: moderateScale(16),
                borderWidth: 1,
                borderColor: palette.cardBorder,
                paddingHorizontal: scale(18),
                paddingVertical: verticalScale(18),
                gap: verticalScale(12),
            },
            heading: {
                fontFamily: boldFont,
                fontSize: moderateScale(isIndic ? 18 : 17.5),
                lineHeight: moderateScale(isIndic ? 25 : 24),
                color: palette.text,
            },
            paragraph: {
                fontFamily: regularFont,
                fontSize: moderateScale(isIndic ? 14 : 13.5),
                lineHeight: moderateScale(isIndic ? 22 : 20),
                color: palette.textSecondary,
            },
        });
    }, [palette, language]);
};

export default usePrivacyPolicyStyles;