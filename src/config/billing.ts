/**
 * How Premium is bought.
 *  - 'play': Google Play Billing (the Google Play version of the app). No other payment option is shown, because
 *            Google's Payments policy does not allow steering people to another payment method inside the app.
 *  - 'web' : the website's Paystack checkout (the downloadable APK and the website).
 * Chosen at build time with VITE_BILLING_MODE ('play' for the Play Store build, see `npm run build:play`).
 */
const env = (import.meta as any).env as Record<string, string | undefined>;

export type BillingMode = 'play' | 'web';
export const BILLING_MODE: BillingMode = env.VITE_BILLING_MODE === 'play' ? 'play' : 'web';
export const isPlayBilling = BILLING_MODE === 'play';

/** Must match the subscription you create in Play Console (Monetize > Subscriptions). */
export const PLAY_PRODUCT_ID: string = env.VITE_PLAY_PRODUCT_ID || 'ai_brief_premium';
/** The base plan ID of that subscription (monthly). */
export const PLAY_BASE_PLAN_ID: string = env.VITE_PLAY_BASE_PLAN_ID || 'monthly';
