import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ErrorCode,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
} from 'react-native-iap';

export const IAP_SKUS = [
  'ad_free_7d',
  'ad_free_1m',
  'ad_free_1y',
  'ad_free_lifetime',
] as const;

export type IapSku = (typeof IAP_SKUS)[number];

const STORAGE_KEY = '@radha_naam_jap_ad_free_state_v1';

export interface AdFreeState {
  isLifetime: boolean;
  paidExpiresAt: number; // timestamp in ms for 7d / 1m / 1y
  rewardedExpiresAt: number; // timestamp in ms for 30m rewarded ad
}

const DEFAULT_STATE: AdFreeState = {
  isLifetime: false,
  paidExpiresAt: 0,
  rewardedExpiresAt: 0,
};

const SKU_DAYS: Record<Exclude<IapSku, 'ad_free_lifetime'>, number> = {
  ad_free_7d: 7,
  ad_free_1m: 30,
  ad_free_1y: 365,
};

export async function loadAdFreeState(): Promise<AdFreeState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

export async function saveAdFreeState(state: AdFreeState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function isAnyAdFreeActive(state: AdFreeState, now = Date.now()): boolean {
  if (state.isLifetime) return true;
  if (state.paidExpiresAt > now) return true;
  if (state.rewardedExpiresAt > now) return true;
  return false;
}

export async function grantRewardedAdFree30Min(): Promise<AdFreeState> {
  const current = await loadAdFreeState();
  const now = Date.now();
  const baseTime = Math.max(current.rewardedExpiresAt, now);
  const updated: AdFreeState = {
    ...current,
    rewardedExpiresAt: baseTime + 30 * 60 * 1000,
  };
  await saveAdFreeState(updated);
  return updated;
}

function extractSku(purchase: any): IapSku | undefined {
  const candidate =
    purchase?.productId ??
    purchase?.sku ??
    purchase?.productIds?.[0] ??
    purchase?.skus?.[0];
  if (typeof candidate === 'string' && (IAP_SKUS as readonly string[]).includes(candidate)) {
    return candidate as IapSku;
  }
  return undefined;
}

function applyPurchaseToState(current: AdFreeState, purchase: any): AdFreeState {
  const productId = extractSku(purchase);
  if (!productId) return current;

  if (productId === 'ad_free_lifetime') {
    return {
      ...current,
      isLifetime: true,
    };
  }

  const days = SKU_DAYS[productId];
  const rawDate = purchase?.transactionDate;
  const baseMs = typeof rawDate === 'number' ? rawDate : Number(rawDate);
  const validBase = Number.isFinite(baseMs) && baseMs > 0 ? baseMs : Date.now();
  const computedExpiry = validBase + days * 24 * 60 * 60 * 1000;

  return {
    ...current,
    paidExpiresAt: Math.max(current.paidExpiresAt, computedExpiry),
  };
}

export async function initBillingAndFetchProducts(): Promise<{
  products: any[];
  adFreeState: AdFreeState;
}> {
  await initConnection();

  const items = await fetchProducts({
    skus: [...IAP_SKUS],
    type: 'in-app',
  });

  const products = Array.isArray(items) ? items : [];

  let state = await loadAdFreeState();
  const history = await getAvailablePurchases();
  const purchasesList = Array.isArray(history) ? history : [];

  for (const item of purchasesList) {
    state = applyPurchaseToState(state, item);
  }
  await saveAdFreeState(state);

  return { products, adFreeState: state };
}

export function attachBillingListeners(callbacks: {
  onStateUpdated: (state: AdFreeState) => void;
  onPurchaseSuccess: (sku: string, state: AdFreeState) => void;
  onPurchaseError: (message: string, cancelled: boolean) => void;
}) {
  const purchaseSub = purchaseUpdatedListener(async (purchase: Purchase | any) => {
    const p: any = purchase;
    const hasReceipt = Boolean(
      p?.transactionReceipt || p?.purchaseToken || p?.transactionId || p?.id
    );
    if (!hasReceipt) return;

    try {
      await finishTransaction({
        purchase,
        isConsumable: false,
      } as any);

      const current = await loadAdFreeState();
      const updated = applyPurchaseToState(current, p);
      await saveAdFreeState(updated);

      const sku = extractSku(p) ?? String(p?.productId ?? p?.productIds?.[0] ?? '');
      callbacks.onStateUpdated(updated);
      callbacks.onPurchaseSuccess(sku, updated);
    } catch (err: any) {
      callbacks.onPurchaseError(
        err?.message || 'Transaction completion failed',
        false
      );
    }
  });

  const errorSub = purchaseErrorListener((error: any) => {
    const codeStr = String(error?.code ?? '');
    const cancelled =
      codeStr === String((ErrorCode as any)?.UserCancelled ?? '') ||
      codeStr === String((ErrorCode as any)?.E_USER_CANCELLED ?? '') ||
      codeStr === 'UserCancelled' ||
      codeStr === 'E_USER_CANCELLED' ||
      codeStr === 'user-cancelled';

    callbacks.onPurchaseError(error?.message || 'Purchase failed', cancelled);
  });

  return () => {
    purchaseSub?.remove();
    errorSub?.remove();
  };
}

export async function buyIapSku(sku: IapSku): Promise<void> {
  const req = requestPurchase as (params: any) => Promise<any>;

  try {
    await req({
      type: 'in-app',
      request: {
        google: {
          skus: [sku],
        },
        apple: {
          sku,
        },
      },
    });
    return;
  } catch (err: any) {
    const msg = String(err?.message ?? '');
    if (!msg.toLowerCase().includes('missing purchase request configuration')) {
      throw err;
    }
  }

  await req({
    skus: [sku],
    sku,
  });
}

export async function restoreIapPurchases(): Promise<AdFreeState> {
  let state = await loadAdFreeState();
  const history = await getAvailablePurchases();
  const purchasesList = Array.isArray(history) ? history : [];

  for (const item of purchasesList) {
    state = applyPurchaseToState(state, item);
  }
  await saveAdFreeState(state);
  return state;
}