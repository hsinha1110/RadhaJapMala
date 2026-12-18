import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ICONS } from '@/assets/icons';
import { scale, verticalScale } from '@/styles/scaling';
import { DrawerHeaderBannerProps } from '@/navigation/types';
import useDrawerStyles from '@/navigation/styles';
import CurvedHeaderArt from '@/components/CustomHeaderArt/CustomHeaderArt';

const DRAWER_WIDTH = scale(295);
const HEADER_BODY_HEIGHT = verticalScale(106);
const LOGO_IMAGE_SOURCE = ICONS.onboarding;
const DRAWER_GRADIENT_ID = 'drawerHeaderGrad';
const DRAWER_GOLD_GRADIENT_ID = 'drawerGoldWaveGrad';

const DEFAULT_TITLE = 'राधा नाम जप';
const DEFAULT_SUBTITLE = 'Radha Naam Jap Counter';
const DEFAULT_MOTTO = '|| राधे राधे ||';

const DrawerHeaderBanner: React.FC<DrawerHeaderBannerProps> = ({
  palette,
  topInset,
  curveHeight,
}) => {
  const { t, i18n } = useTranslation();
  const styles = useDrawerStyles(palette, topInset, curveHeight);

  const [activeLang, setActiveLang] = useState<string>(
    () => i18n.resolvedLanguage || i18n.language || 'hi',
  );
  const langRef = useRef(activeLang);
  langRef.current = activeLang;

  useEffect(() => {
    const handleLangChange = (lng?: string) => {
      const next = lng || i18n.resolvedLanguage || i18n.language || 'hi';
      if (langRef.current !== next) {
        langRef.current = next;
        setActiveLang(next);
      }
    };

    i18n.on('languageChanged', handleLangChange);
    return () => {
      i18n.off('languageChanged', handleLangChange);
    };
  }, [i18n]);

  const headerContentHeight = topInset + HEADER_BODY_HEIGHT;

  const { titleText, subtitleText, mottoText } = useMemo(
    () => ({
      titleText: String(
        t('drawer.title', {
          lng: activeLang,
          defaultValue: DEFAULT_TITLE,
        }),
      ),
      subtitleText: String(
        t('drawer.subtitle', {
          lng: activeLang,
          defaultValue: DEFAULT_SUBTITLE,
        }),
      ),
      mottoText: String(
        t('drawer.motto', {
          lng: activeLang,
          defaultValue: DEFAULT_MOTTO,
        }),
      ),
    }),
    [t, activeLang],
  );

  return (
    <View style={styles.headerWrapper}>
      <CurvedHeaderArt
        width={DRAWER_WIDTH}
        contentHeight={headerContentHeight}
        curveHeight={curveHeight}
        language={activeLang}
        gradientId={DRAWER_GRADIENT_ID}
        goldGradientId={DRAWER_GOLD_GRADIENT_ID}
      />
      <View style={styles.headerBox}>
        <View style={styles.logoRing}>
          <Image
            source={LOGO_IMAGE_SOURCE}
            style={styles.logoImage}
            resizeMode="contain"
            fadeDuration={0}
            accessible={false}
          />
        </View>
        <View style={styles.headerDivider} />
        <View style={styles.headerTextCol}>
          <Text style={styles.headerTitle} numberOfLines={1} allowFontScaling={false}>
            {titleText}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1} allowFontScaling={false}>
            {subtitleText}
          </Text>
          <View style={styles.mottoRow}>
            <View style={styles.mottoLine} />
            <Text style={styles.mottoText} numberOfLines={1} allowFontScaling={false}>
              {mottoText}
            </Text>
            <View style={styles.mottoLine} />
          </View>
        </View>
      </View>
    </View>
  );
};

DrawerHeaderBanner.displayName = 'DrawerHeaderBanner';

export default memo(DrawerHeaderBanner);