
import { memo, useMemo } from 'react';
import {
  Text,
  Pressable,
  useColorScheme,
  I18nManager,
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';

import useRTLStyles from './styles';
import type { PrimaryButtonProps } from '@/navigation/types';
import type { ThemeType } from '@/styles/colors';
import FontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';

type SupportedLang = 'hi' | 'en' | 'mr' | 'gu' | 'ta' | 'bn';

const INDIC_LANGUAGES = new Set<SupportedLang>([
  'hi',
  'mr',
  'gu',
  'ta',
  'bn',
]);

const FONT_MAP: Record<SupportedLang, string> = {
  hi: FontFamily.NotoSansDevanagariSemiBold,
  en: FontFamily.InterSemiBold,
  mr: FontFamily.NotoSansDevanagariSemiBold,
  gu: FontFamily.NotoSansGujaratiSemiBold,
  ta: FontFamily.NotoSansTamilSemiBold,
  bn: FontFamily.NotoSansBengaliSemiBold,
};

const normalizeLanguage = (language?: string): SupportedLang => {
  const base = (language || 'hi')
    .split(/[-_]/)[0]
    .toLowerCase();

  return Object.prototype.hasOwnProperty.call(FONT_MAP, base)
    ? (base as SupportedLang)
    : 'hi';
};

const GRADIENT_COLORS = ['#4B006E', '#850078', '#B51270'];
const GRADIENT_START = { x: 0, y: 0 };
const GRADIENT_END = { x: 1, y: 0 };

const PrimaryButton = ({
  title,
  loadingTitle,
  loading = false,
  disabled = false,
  onPress,
  buttonStyle,
  textStyle,
}: PrimaryButtonProps) => {
  const { t, i18n } = useTranslation();

  const colorScheme = useColorScheme();

  const theme: ThemeType =
    colorScheme === 'dark' ? 'dark' : 'light';

  const isRTL = I18nManager.isRTL;

  const activeLanguage = normalizeLanguage(
    i18n.resolvedLanguage || i18n.language,
  );

  const styles = useRTLStyles(isRTL, theme);

  const languageTextStyle = useMemo(() => {
    const isIndic = INDIC_LANGUAGES.has(activeLanguage);

    return {
      fontFamily: FONT_MAP[activeLanguage],
      fontSize: moderateScale(isIndic ? 16 : 15.5),
      lineHeight: moderateScale(isIndic ? 23 : 21),
    };
  }, [activeLanguage]);

  const isDisabled = disabled || loading;

  const displayedTitle = loading
    ? loadingTitle || t('common.loading', { lng: activeLanguage })
    : title;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.primaryButton,
        isDisabled && styles.disabledButton,
        pressed && !isDisabled && styles.pressedButton,
        buttonStyle,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
    >
      <LinearGradient
        colors={GRADIENT_COLORS}
        start={GRADIENT_START}
        end={GRADIENT_END}
        style={styles.gradient}
      >
        <Text
          style={[
            styles.buttonText,
            textStyle,
            languageTextStyle,
          ]}
        >
          {displayedTitle}
        </Text>
      </LinearGradient>
    </Pressable>
  );
};

PrimaryButton.displayName = 'PrimaryButton';

export default memo(PrimaryButton);
