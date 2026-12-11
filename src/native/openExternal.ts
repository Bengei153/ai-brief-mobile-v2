import { Browser } from '@capacitor/browser';
import { hasNativeBridge } from './bridge';

/** Opens a link in the in-app browser on the phone, or a new tab in a desktop browser. */
export const openExternal = (url: string): void => {
  if (hasNativeBridge) { Browser.open({ url }).catch(() => undefined); return; }
  window.open(url, '_blank', 'noopener,noreferrer');
};
