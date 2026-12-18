import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CheckCircleIcon } from 'react-native-heroicons/solid';
import { LockClosedIcon } from 'react-native-heroicons/outline';

import StreakActionButton from '@/components/StreakActionButton/StreakActionButton';
import { MAX_BOOST_GAP_DAYS } from '@/constants/data';
import { MilestoneRowProps } from '@/navigation/types';
import useMilestoneRowStyles from './styles';

const SUPPORTED_LANGS = new Set(['hi', 'en', 'mr', 'gu', 'bn', 'ta']);

const normalizeLang = (lng?: string): string => {
    const base = (lng || 'hi').split(/[-_]/)[0].toLowerCase();
    return SUPPORTED_LANGS.has(base) ? base : 'hi';
};

const ICON_SIZE_UNLOCKED = 24;
const ICON_SIZE_LOCKED = 22;
const CTA_ICON_SIZE = 16;
const CTA_ACTIVE_OPACITY = 0.82;

const areMilestoneRowPropsEqual = (
    prev: MilestoneRowProps,
    next: MilestoneRowProps,
): boolean =>
    prev.item.id === next.item.id &&
    prev.item.daysRequired === next.item.daysRequired &&
    prev.item.titleKey === next.item.titleKey &&
    prev.item.subtitleKey === next.item.subtitleKey &&
    prev.currentStreak === next.currentStreak &&
    prev.daysUnitText === next.daysUnitText &&
    prev.repairCtaText === next.repairCtaText &&
    prev.isActionDisabled === next.isActionDisabled &&
    prev.unlockedIconColor === next.unlockedIconColor &&
    prev.lockedIconColor === next.lockedIconColor &&
    prev.whiteIconColor === next.whiteIconColor &&
    prev.theme === next.theme &&
    prev.language === next.language &&
    prev.translate === next.translate &&
    prev.onAddMilestone === next.onAddMilestone;

const MilestoneRow = memo<MilestoneRowProps>(
    ({
        item,
        currentStreak,
        daysUnitText,
        repairCtaText,
        isActionDisabled,
        unlockedIconColor,
        lockedIconColor,
        whiteIconColor,
        theme,
        language,
        translate,
        onAddMilestone,
    }) => {
        const { i18n } = useTranslation();

        const [i18nLang, setI18nLang] = useState<string>(() =>
            normalizeLang(i18n.resolvedLanguage || i18n.language),
        );

        useEffect(() => {
            const handleLanguageChanged = (lng?: string) => {
                const next = normalizeLang(
                    lng || i18n.resolvedLanguage || i18n.language,
                );
                setI18nLang(prev => (prev === next ? prev : next));
            };

            i18n.on('languageChanged', handleLanguageChanged);
            return () => {
                i18n.off('languageChanged', handleLanguageChanged);
            };
        }, [i18n]);

        const activeLanguage = useMemo(
            () => normalizeLang(language || i18nLang),
            [language, i18nLang],
        );

        const rowStyles = useMilestoneRowStyles(theme, activeLanguage);

        const { unlocked, canAdd } = useMemo(() => {
            const isUnlocked = currentStreak >= item.daysRequired;
            const gap = item.daysRequired - currentStreak;
            return {
                unlocked: isUnlocked,
                canAdd: !isUnlocked && gap > 0 && gap <= MAX_BOOST_GAP_DAYS,
            };
        }, [currentStreak, item.daysRequired]);

        const handlePress = useCallback(() => {
            onAddMilestone(item);
        }, [onAddMilestone, item]);

        const rowStyle = useMemo(
            () =>
                unlocked
                    ? [rowStyles.milestoneRow, rowStyles.milestoneRowUnlocked]
                    : rowStyles.milestoneRow,
            [rowStyles.milestoneRow, rowStyles.milestoneRowUnlocked, unlocked],
        );

        const actionButtonStyle = useMemo(
            () => [rowStyles.repairBtn, rowStyles.milestoneBtnNoShrink],
            [rowStyles.repairBtn, rowStyles.milestoneBtnNoShrink],
        );

        return (
            <View style={rowStyle}>
                <View style={rowStyles.milestoneIconWrap}>
                    {unlocked ? (
                        <CheckCircleIcon
                            size={ICON_SIZE_UNLOCKED}
                            color={unlockedIconColor}
                        />
                    ) : (
                        <LockClosedIcon
                            size={ICON_SIZE_LOCKED}
                            color={lockedIconColor}
                        />
                    )}
                </View>

                <View style={rowStyles.milestoneInfo}>
                    <Text style={rowStyles.milestoneTitle}>
                        {translate(item.titleKey)}
                    </Text>
                    <Text style={rowStyles.milestoneSub}>
                        {translate(item.subtitleKey)}
                    </Text>
                </View>

                <View
                    style={[
                        rowStyles.milestoneBadge,
                        rowStyles.milestoneBadgeNoShrink,
                    ]}
                >
                    <Text
                        style={rowStyles.milestoneBadgeText}
                        numberOfLines={1}
                    >
                        {item.daysRequired} {daysUnitText}
                    </Text>
                </View>

                {canAdd && (
                    <StreakActionButton
                        label={repairCtaText}
                        onPress={handlePress}
                        disabled={isActionDisabled}
                        iconColor={whiteIconColor}
                        iconSize={CTA_ICON_SIZE}
                        buttonStyle={actionButtonStyle}
                        disabledStyle={rowStyles.actionDisabled}
                        textStyle={rowStyles.repairBtnText}
                    />
                )}
            </View>
        );
    },
    areMilestoneRowPropsEqual,
);

MilestoneRow.displayName = 'MilestoneRow';

export default MilestoneRow;