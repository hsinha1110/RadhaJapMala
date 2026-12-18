import React, { memo, useEffect, useMemo, useState } from 'react';
import Svg, {
    Defs,
    LinearGradient,
    Stop,
    Path,
} from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import {
    AppColors,
    Colors,
    ThemeType,
    commonColors,
} from '@/styles/colors';
import { verticalScale } from '@/styles/scaling';
import { CurvedHeaderArtProps } from '@/navigation/types';
import useCurvedHeaderArtStyles from './styles';

export type HeaderLangCode = 'hi' | 'en' | 'mr' | 'gu' | 'bn' | 'ta';

interface ExtendedCurvedHeaderArtProps extends CurvedHeaderArtProps {
    theme?: ThemeType;
    language?: HeaderLangCode | string;
}

const SUPPORTED_LANGS = new Set<HeaderLangCode>(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);
const MIN_HEADER_WIDTH = 200;

const normalizeLang = (lng?: string): HeaderLangCode => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase() as HeaderLangCode;
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const CurvedHeaderArt: React.FC<ExtendedCurvedHeaderArtProps> = ({
    width,
    contentHeight,
    curveHeight,
    theme = 'light',
    language: controlledLanguage,
    gradientId = 'headerPurpleGrad',
    goldGradientId = 'headerGoldWaveGrad',
    style,
}) => {
    const { i18n } = useTranslation();

    const [activeLang, setActiveLang] = useState<HeaderLangCode>(() =>
        normalizeLang(
            controlledLanguage || i18n.resolvedLanguage || i18n.language,
        ),
    );

    useEffect(() => {
        if (controlledLanguage) {
            const next = normalizeLang(controlledLanguage);
            setActiveLang(prev => (prev === next ? prev : next));
        }
    }, [controlledLanguage]);

    useEffect(() => {
        const handleLangChange = (lng?: string) => {
            if (controlledLanguage) {
                return;
            }
            const next = normalizeLang(
                lng || i18n.resolvedLanguage || i18n.language,
            );
            setActiveLang(prev => (prev === next ? prev : next));
        };

        i18n.on('languageChanged', handleLangChange);
        return () => {
            i18n.off('languageChanged', handleLangChange);
        };
    }, [i18n, controlledLanguage]);

    const styles = useCurvedHeaderArtStyles(activeLang);

    const safeWidth = Math.max(width, MIN_HEADER_WIDTH);
    const bodyBottom = contentHeight;
    const dipY = contentHeight + curveHeight;
    const totalHeight = dipY + verticalScale(3);
    const viewBox = `0 0 ${safeWidth} ${totalHeight}`;

    const palette = useMemo(
        () => (Colors[theme] ?? Colors.light) as AppColors,
        [theme],
    );

    const gradientStops = useMemo(() => {
        if (theme === 'dark') {
            return {
                start: palette.purpleDeep ?? palette.primary,
                mid: palette.purpleRich ?? palette.primary,
                end: palette.headerGradEnd ?? commonColors.headerGradEnd,
            };
        }

        if (theme === 'purple') {
            return {
                start: palette.headerGradStart ?? commonColors.headerGradStart,
                mid: palette.headerGradMid ?? commonColors.headerGradMid,
                end: palette.headerGradEnd ?? commonColors.headerGradEnd,
            };
        }

        return {
            start: palette.headerGradStart ?? commonColors.headerGradStart,
            mid: palette.headerGradMid ?? commonColors.headerGradMid,
            end: palette.headerGradEnd ?? commonColors.headerGradEnd,
        };
    }, [theme, palette]);

    const goldStops = useMemo(
        () => ({
            start: palette.goldWaveStart ?? commonColors.goldWaveStart,
            mid: palette.goldWaveMid ?? commonColors.goldWaveMid,
            end: palette.goldWaveEnd ?? commonColors.goldWaveEnd,
        }),
        [palette],
    );

    const { mainBodyPath, goldWavePath } = useMemo(() => {
        const waveOffset1 = verticalScale(1.5);
        const waveOffset2 = verticalScale(4);
        const waveOffset3 = verticalScale(4.5);

        const bodyPath = [
            `M 0 0`,
            `L ${safeWidth} 0`,
            `L ${safeWidth} ${bodyBottom * 0.78}`,
            `Q ${safeWidth * 0.55} ${dipY + waveOffset2} 0 ${bodyBottom * 0.94}`,
            `Z`,
        ].join(' ');

        const wavePath = [
            `M 0 ${bodyBottom * 0.92}`,
            `Q ${safeWidth * 0.55} ${dipY + waveOffset1} ${safeWidth} ${bodyBottom * 0.76}`,
            `L ${safeWidth} ${bodyBottom * 0.79}`,
            `Q ${safeWidth * 0.55} ${dipY + waveOffset3} 0 ${bodyBottom * 0.95}`,
            `Z`,
        ].join(' ');

        return {
            mainBodyPath: bodyPath,
            goldWavePath: wavePath,
        };
    }, [safeWidth, bodyBottom, dipY]);

    const svgStyle = useMemo(
        () => (style ? [styles.svg, style] : styles.svg),
        [styles.svg, style],
    );

    const mainFillUrl = `url(#${gradientId})`;
    const goldFillUrl = `url(#${goldGradientId})`;

    return (
        <Svg
            width={safeWidth}
            height={totalHeight}
            viewBox={viewBox}
            pointerEvents="none"
            accessible={false}
            style={svgStyle}
        >
            <Defs>
                <LinearGradient
                    id={gradientId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="65%"
                >
                    <Stop offset="0%" stopColor={gradientStops.start} />
                    <Stop offset="52%" stopColor={gradientStops.mid} />
                    <Stop offset="100%" stopColor={gradientStops.end} />
                </LinearGradient>

                <LinearGradient
                    id={goldGradientId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                >
                    <Stop offset="0%" stopColor={goldStops.start} />
                    <Stop offset="50%" stopColor={goldStops.mid} />
                    <Stop offset="100%" stopColor={goldStops.end} />
                </LinearGradient>
            </Defs>

            <Path d={mainBodyPath} fill={mainFillUrl} />
            <Path d={goldWavePath} fill={goldFillUrl} />
        </Svg>
    );
};

CurvedHeaderArt.displayName = 'CurvedHeaderArt';

export default memo(CurvedHeaderArt);