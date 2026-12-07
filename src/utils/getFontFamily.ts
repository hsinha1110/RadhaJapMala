
import FontFamily from '@/styles/fontFamily';

type FontWeight = 'Regular' | 'Medium' | 'SemiBold' | 'Bold';

const getFontFamily = (
  language: string,
  weight: FontWeight = 'Regular',
) => {
  switch (language) {
    case 'hi':
    case 'mr':
      return FontFamily[`NotoSansDevanagari${weight}`];

    case 'ta':
      return FontFamily[`NotoSansTamil${weight}`];

    case 'gu':
      return FontFamily[`NotoSansGujarati${weight}`];

    case 'bn':
      return FontFamily[`NotoSansBengali${weight}`];

    case 'en':
    default:
      return FontFamily[`Inter${weight}`];
  }
};

export default getFontFamily;
