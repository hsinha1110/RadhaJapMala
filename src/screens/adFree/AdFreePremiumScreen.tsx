import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  buyIapSku,
  grantRewardedAdFree30Min,
  isAnyAdFreeActive,
  restoreIapPurchases,
  type AdFreeState,
  type IapSku,
} from '../../iap/billing';

interface PlanOption {
  sku: IapSku;
  tabLabel: string;
  headline: string;
  tagline: string;
  mrp: string;
  fallbackPrice: string;
  savingText: string;
}

const PLAN_OPTIONS: PlanOption[] = [
  {
    sku: 'ad_free_7d',
    tabLabel: '7 दिन',
    headline: '7 दिन का ट्रायल पास',
    tagline: 'एक सप्ताह तक बिना विज्ञापन नाम जप',
    mrp: '₹49',
    fallbackPrice: '₹11',
    savingText: '78% बचत',
  },
  {
    sku: 'ad_free_1m',
    tabLabel: '1 माह',
    headline: '1 माह विज्ञापन-मुक्त पास',
    tagline: '30 दिन तक पूर्णतः निर्बाध साधना',
    mrp: '₹99',
    fallbackPrice: '₹29',
    savingText: '70% बचत',
  },
  {
    sku: 'ad_free_1y',
    tabLabel: '1 वर्ष',
    headline: '1 वर्ष विज्ञापन-मुक्त पास',
    tagline: '365 दिन बिना किसी विज्ञापन के',
    mrp: '₹499',
    fallbackPrice: '₹149',
    savingText: '70% बचत',
  },
  {
    sku: 'ad_free_lifetime',
    tabLabel: 'आजीवन',
    headline: 'आजीवन वीआईपी (Lifetime)',
    tagline: 'एक बार भुगतान, हमेशा के लिए विज्ञापन मुक्त',
    mrp: '₹999',
    fallbackPrice: '₹299',
    savingText: 'सर्वश्रेष्ठ',
  },
];

interface Props {
  products: any[];
  adFreeState: AdFreeState;
  loadingBilling: boolean;
  buyingSku: IapSku | null;
  setBuyingSku: (sku: IapSku | null) => void;
  onStateChange: (nextState: AdFreeState) => void;
  onClose: () => void;
}

export default function AdFreePremiumScreen({
  products,
  adFreeState,
  loadingBilling,
  buyingSku,
  setBuyingSku,
  onStateChange,
  onClose,
}: Props) {
  const [selectedSku, setSelectedSku] = useState<IapSku>('ad_free_lifetime');
  const [restoring, setRestoring] = useState(false);
  const [rewardLoading, setRewardLoading] = useState(false);

  const adFreeActive = useMemo(
    () => isAnyAdFreeActive(adFreeState),
    [adFreeState]
  );

  const activePlan = useMemo(
    () => PLAN_OPTIONS.find(p => p.sku === selectedSku) ?? PLAN_OPTIONS[3],
    [selectedSku]
  );

  const getStorePrice = (sku: IapSku, fallback: string) => {
    const found = products.find(
      p => (p?.productId ?? p?.sku ?? p?.id) === sku
    );
    return found?.localizedPrice || found?.price || fallback;
  };

  const handleCheckout = async (sku: IapSku) => {
    try {
      setBuyingSku(sku);
      await buyIapSku(sku);
    } catch (err: any) {
      setBuyingSku(null);
      Alert.alert('त्रुटि', err?.message || 'भुगतान शुरू नहीं हो सका।');
    }
  };

  const handleRestore = async () => {
    try {
      setRestoring(true);
      const nextState = await restoreIapPurchases();
      onStateChange(nextState);
      const active = isAnyAdFreeActive(nextState);
      Alert.alert(
        active ? 'रिस्टोर सफल' : 'कोई खरीद नहीं मिली',
        active
          ? 'आपका विज्ञापन-मुक्त प्लान सक्रिय कर दिया गया है।'
          : 'इस खाते में कोई सक्रिय खरीद नहीं मिली।'
      );
    } catch (err: any) {
      Alert.alert('त्रुटि', err?.message || 'रिस्टोर करने में समस्या आई।');
    } finally {
      setRestoring(false);
    }
  };

  const handleReward30Min = async () => {
    try {
      setRewardLoading(true);
      const nextState = await grantRewardedAdFree30Min();
      onStateChange(nextState);
      Alert.alert(
        '30 मिनट विज्ञापन-मुक्त',
        'अगले 30 मिनट तक ऐप बिना विज्ञापन के चलेगा।'
      );
    } catch (err: any) {
      Alert.alert('त्रुटि', err?.message || 'रिवॉर्ड सक्रिय नहीं हो सका।');
    } finally {
      setRewardLoading(false);
    }
  };

  const selectedPrice = getStorePrice(activePlan.sku, activePlan.fallbackPrice);
  const isBuyingSelected = buyingSku === activePlan.sku;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onClose}
          style={styles.headerSideBtn}
          activeOpacity={0.75}
        >
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>विज्ञापन-मुक्त पास</Text>

        <TouchableOpacity
          onPress={handleRestore}
          disabled={restoring}
          style={styles.headerSideBtn}
          activeOpacity={0.75}
        >
          <Text style={styles.restoreText}>{restoring ? '...' : 'रिस्टोर'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Strip */}
        <View style={styles.statusStrip}>
          <Text style={styles.statusStripText}>
            {adFreeActive
              ? adFreeState.isLifetime
                ? '✦ आजीवन विज्ञापन-मुक्त पास सक्रिय है'
                : '✦ विज्ञापन-मुक्त समय सक्रिय है'
              : '✿ शांत जप के लिए विज्ञापन हटाएं'}
          </Text>
          {loadingBilling ? (
            <ActivityIndicator size="small" color="#BE123C" />
          ) : null}
        </View>

        {/* Horizontal Selector Pills */}
        <Text style={styles.selectorLabel}>प्लान अवधि चुनें</Text>
        <View style={styles.pillRow}>
          {PLAN_OPTIONS.map(opt => {
            const isSelected = opt.sku === selectedSku;
            return (
              <TouchableOpacity
                key={opt.sku}
                onPress={() => setSelectedSku(opt.sku)}
                activeOpacity={0.8}
                style={[styles.pill, isSelected && styles.pillSelected]}
              >
                <Text
                  style={[
                    styles.pillText,
                    isSelected && styles.pillTextSelected,
                  ]}
                >
                  {opt.tabLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Plan Spotlight Card */}
        <View style={styles.spotlightCard}>
          <View style={styles.spotlightTop}>
            <View style={styles.savingTag}>
              <Text style={styles.savingTagText}>{activePlan.savingText}</Text>
            </View>
            <Text style={styles.oneTimeBadge}>एक बार भुगतान</Text>
          </View>

          <Text style={styles.spotlightTitle}>{activePlan.headline}</Text>
          <Text style={styles.spotlightSub}>{activePlan.tagline}</Text>

          <View style={styles.priceBox}>
            <Text style={styles.mrpStrike}>{activePlan.mrp}</Text>
            <Text style={styles.mainPrice}>{selectedPrice}</Text>
          </View>

          <TouchableOpacity
            style={styles.primaryActionBtn}
            disabled={Boolean(buyingSku)}
            onPress={() => handleCheckout(activePlan.sku)}
            activeOpacity={0.85}
          >
            {isBuyingSelected ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryActionText}>
                {selectedPrice} में पास सक्रिय करें
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* All Plans Quick Comparison List */}
        <View style={styles.allPlansBox}>
          <Text style={styles.sectionMiniTitle}>सभी उपलब्ध विकल्प</Text>
          {PLAN_OPTIONS.map(opt => {
            const price = getStorePrice(opt.sku, opt.fallbackPrice);
            const activeRow = opt.sku === selectedSku;
            const busy = buyingSku === opt.sku;

            return (
              <TouchableOpacity
                key={opt.sku}
                style={[styles.listRow, activeRow && styles.listRowActive]}
                onPress={() => setSelectedSku(opt.sku)}
                activeOpacity={0.8}
              >
                <View style={styles.listRowLeft}>
                  <Text style={styles.listRowTitle}>{opt.headline}</Text>
                  <Text style={styles.listRowSub}>
                    MRP {opt.mrp} • {opt.savingText}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.rowBuyChip}
                  disabled={Boolean(buyingSku)}
                  onPress={() => handleCheckout(opt.sku)}
                >
                  {busy ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.rowBuyChipText}>{price}</Text>
                  )}
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 30-Min Rewarded Ad Card */}
        <View style={styles.rewardBox}>
          <View style={styles.rewardTextCol}>
            <Text style={styles.rewardTitle}>30 मिनट नि:शुल्क ब्रेक</Text>
            <Text style={styles.rewardSub}>
              1 वीडियो देखकर आधे घंटे तक बिना विज्ञापन जप करें
            </Text>
          </View>
          <TouchableOpacity
            style={styles.rewardAction}
            disabled={rewardLoading}
            onPress={handleReward30Min}
            activeOpacity={0.85}
          >
            <Text style={styles.rewardActionText}>
              {rewardLoading ? '...' : '30m अनलॉक'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Features Footer */}
        <View style={styles.notesCard}>
          <Text style={styles.noteLine}>❖ ऐप के सभी बैनर और पॉपअप विज्ञापन बंद</Text>
          <Text style={styles.noteLine}>❖ UPI, कार्ड व नेटबैंकिंग से तुरंत एक्टिवेशन</Text>
          <Text style={styles.noteLine}>❖ उसी Google खाते पर खरीद रिस्टोर की सुविधा</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FFF8F6',
    borderBottomWidth: 1,
    borderBottomColor: '#F3D8D2',
  },
  headerSideBtn: {
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  closeIcon: {
    color: '#4C1D24',
    fontSize: 18,
    fontWeight: '700',
  },
  headerTitle: {
    color: '#4C1D24',
    fontSize: 17,
    fontWeight: '800',
  },
  restoreText: {
    color: '#BE123C',
    fontSize: 13,
    fontWeight: '700',
  },
  scrollBody: {
    padding: 16,
    paddingBottom: 32,
  },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFE4E6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  statusStripText: {
    color: '#881337',
    fontSize: 13,
    fontWeight: '700',
  },
  selectorLabel: {
    color: '#6B3A42',
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  pill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBC7C0',
    alignItems: 'center',
  },
  pillSelected: {
    backgroundColor: '#BE123C',
    borderColor: '#BE123C',
  },
  pillText: {
    color: '#4C1D24',
    fontSize: 12.5,
    fontWeight: '700',
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
  spotlightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    marginBottom: 16,
  },
  spotlightTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  savingTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  savingTagText: {
    color: '#B45309',
    fontSize: 11,
    fontWeight: '800',
  },
  oneTimeBadge: {
    color: '#881337',
    fontSize: 11.5,
    fontWeight: '700',
  },
  spotlightTitle: {
    color: '#2B1116',
    fontSize: 20,
    fontWeight: '900',
  },
  spotlightSub: {
    color: '#6E474E',
    fontSize: 13,
    marginTop: 4,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginTop: 14,
    marginBottom: 16,
  },
  mrpStrike: {
    color: '#9CA3AF',
    fontSize: 15,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  mainPrice: {
    color: '#BE123C',
    fontSize: 28,
    fontWeight: '900',
  },
  primaryActionBtn: {
    backgroundColor: '#BE123C',
    height: 48,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
  },
  allPlansBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F0D5CF',
    marginBottom: 16,
  },
  sectionMiniTitle: {
    color: '#4C1D24',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 6,
    backgroundColor: '#FFFDFC',
  },
  listRowActive: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FDA4AF',
  },
  listRowLeft: {
    flex: 1,
    paddingRight: 10,
  },
  listRowTitle: {
    color: '#2B1116',
    fontSize: 14,
    fontWeight: '700',
  },
  listRowSub: {
    color: '#7A545B',
    fontSize: 11.5,
    marginTop: 2,
  },
  rowBuyChip: {
    backgroundColor: '#D97706',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 9,
    minWidth: 62,
    alignItems: 'center',
  },
  rowBuyChipText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  rewardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF9EE',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F59E0B',
    marginBottom: 16,
    gap: 10,
  },
  rewardTextCol: {
    flex: 1,
  },
  rewardTitle: {
    color: '#2B1116',
    fontSize: 14.5,
    fontWeight: '800',
  },
  rewardSub: {
    color: '#6E474E',
    fontSize: 12,
    marginTop: 2,
  },
  rewardAction: {
    backgroundColor: '#B45309',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
  },
  rewardActionText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  notesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F0D5CF',
  },
  noteLine: {
    color: '#4C1D24',
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 6,
  },
});