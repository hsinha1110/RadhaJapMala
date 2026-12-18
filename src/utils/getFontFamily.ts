
import FontFamily from '@/styles/fontFamily';

type FontWeight =
  | 'Regular'
  | 'Medium'
  | 'SemiBold'
  | 'Bold';

type FontFamilyKey = keyof typeof FontFamily;

const getFontFamily = (
  language: string = 'hi',
  weight: FontWeight = 'Regular',
): string => {
  const lang = language
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];

  let fontKey: FontFamilyKey;

  switch (lang) {
    case 'hi':
    case 'mr':
      fontKey = `NotoSansDevanagari${weight}` as FontFamilyKey;
      break;

    case 'ta':
      fontKey = `NotoSansTamil${weight}` as FontFamilyKey;
      break;

    case 'gu':
      fontKey = `NotoSansGujarati${weight}` as FontFamilyKey;
      break;

    case 'bn':
      fontKey = `NotoSansBengali${weight}` as FontFamilyKey;
      break;

    case 'en':
    default:
      fontKey = `Inter${weight}` as FontFamilyKey;
      break;
  }

  return FontFamily[fontKey];
};

export default getFontFamily;
