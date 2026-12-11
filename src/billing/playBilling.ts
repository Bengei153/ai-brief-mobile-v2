import { NativePurchases, PURCHASE_TYPE } from '@capgo/native-purchases';
import { hasNativeBridge } from '../native/bridge';
import { isPlayBilling, PLAY_BASE_PLAN_ID, PLAY_PRODUCT_ID } from '../config/billing';
import { verifyGooglePlayPurchase } from '../api/premium';

/** Everything the app needs from Google Play Billing, in one place. Only active in the Play build, on a real phone. */

export type PurchaseOutcome =
  | { status: 'success' }
  | { status: 'pending' }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

export const playBillingEnabled = (): boolean => isPlayBilling && hasNativeBridge;

/**
 * Google ties each purchase to a short, non-personal "account id" we choose. We use a hash of the user id, so the server can
 * check that a purchase token really belongs to the person asking (one person cannot hand their receipt to another account).
 */
export const accountTokenFor = async (userId: string): Promise<string> => {
  const normalised = userId.toLowerCase().replace(/-/g, '');
  const bytes = new TextEncoder().encode(normalised);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const isBillingAvailable = async (): Promise<boolean> => {
  if (!playBillingEnabled()) return false;
  try { return (await NativePurchases.isBillingSupported()).isBillingSupported; } catch { return false; }
};

/** The localised price Google will charge, for example "₦2,500.00". Null if the product is not set up yet. */
export const getPremiumPrice = async (): Promise<string | null> => {
  try {
    const { products } = await NativePurchases.getProducts({ productIdentifiers: [PLAY_PRODUCT_ID], productType: PURCHASE_TYPE.SUBS });
    return products?.[0]?.priceString ?? null;
  } catch { return null; }
};

const errorMessage = (err: unknown): string => {
  const e = err as { message?: string; code?: string } | undefined;
  return e?.message || 'Something went wrong with Google Play. Please try again.';
};

/** Starts the Google Play purchase sheet, then asks our server to verify it and grant Premium. */
export const purchasePremium = async (userId: string): Promise<PurchaseOutcome> => {
  try {
    const transaction = await NativePurchases.purchaseProduct({
      productIdentifier: PLAY_PRODUCT_ID,
      planIdentifier: PLAY_BASE_PLAN_ID,
      productType: PURCHASE_TYPE.SUBS,
      appAccountToken: await accountTokenFor(userId),
      // The server acknowledges the purchase after it has granted Premium, so a failed grant is retried, not lost.
      autoAcknowledgePurchases: false,
    });
    if (!transaction.purchaseToken) return { status: 'error', message: 'Google Play did not return a purchase. Please try again.' };
    const status = await verifyGooglePlayPurchase(transaction.productIdentifier || PLAY_PRODUCT_ID, transaction.purchaseToken);
    // The server asked Google. Only say "success" if Premium is really on (a slow payment method can still be pending).
    return status.isPremium ? { status: 'success' } : { status: 'pending' };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    const text = errorMessage(err);
    if (code === 'USER_CANCELED' || /cancel/i.test(text)) return { status: 'cancelled' };
    if (code === 'PURCHASE_PENDING' || /pending/i.test(text)) return { status: 'pending' };
    if (code === 'ITEM_ALREADY_OWNED') {
      // They already subscribed (maybe on this phone earlier): just re-check it with the server.
      const restored = await syncPlayPurchases();
      return restored ? { status: 'success' } : { status: 'error', message: 'You already have this subscription. If Premium is not active, tap Restore.' };
    }
    return { status: 'error', message: text };
  }
};

/**
 * Re-checks every subscription Google reports for this account with our server. Runs when the app opens and from "Restore".
 * Renewals work this way too: each check moves the Premium end date to Google's current expiry.
 * Returns true if at least one purchase was verified.
 */
export const syncPlayPurchases = async (): Promise<boolean> => {
  if (!playBillingEnabled()) return false;
  try {
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS });
    let verified = false;
    for (const purchase of purchases ?? []) {
      if (!purchase.purchaseToken) continue;
      try {
        const status = await verifyGooglePlayPurchase(purchase.productIdentifier || PLAY_PRODUCT_ID, purchase.purchaseToken);
        if (status.isPremium) verified = true;
      } catch { /* not ours, expired, or server unreachable: try again next time */ }
    }
    return verified;
  } catch { return false; }
};

/** True if this phone's Google account has our Premium subscription (so "Manage in Google Play" has something to manage). */
export const hasPlaySubscription = async (): Promise<boolean> => {
  if (!playBillingEnabled()) return false;
  try {
    const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS });
    return (purchases ?? []).some((p) => Boolean(p.purchaseToken) && (!p.productIdentifier || p.productIdentifier === PLAY_PRODUCT_ID));
  } catch { return false; }
};

export const openSubscriptionSettings = async (): Promise<void> => {
  try { await NativePurchases.manageSubscriptions(); } catch { /* nothing to open */ }
};
