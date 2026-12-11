import { isPlayBilling } from '../config/billing';
import { openExternal } from '../native/openExternal';

/**
 * Opens an announcement's button. In the Play Store build, Google's rules do not allow sending people to another place
 * to pay, so a link to the website's Premium or checkout pages stays inside the app (where Google Play Billing runs).
 */
export const openAnnouncementLink = (url: string, navigate: (to: string) => void): void => {
  if (isPlayBilling) {
    try {
      const target = new URL(url);
      const looksLikePayment = /(^|\.)paystack\.(com|co)$/i.test(target.hostname) || /^\/(premium|checkout|pricing|subscribe)\b/i.test(target.pathname);
      if (looksLikePayment) { navigate('/premium'); return; }
    } catch { /* not a valid URL: open as given */ }
  }
  openExternal(url);
};
