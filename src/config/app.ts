/**
 * App-wide constants that change when the app moves to the Play Store.
 * Everything here can be overridden at build time from .env.production (VITE_*).
 */
const env = (import.meta as any).env as Record<string, string | undefined>;

export const APP_NAME = 'AI Brief';

/** Version shown in the app. Comes from package.json (the same number the Android build uses). */
declare const __APP_VERSION__: string;
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0';

/**
 * Where "Share AI Brief" sends people. Today: the website. After launch: set VITE_APP_DOWNLOAD_URL to the
 * Play Store link (https://play.google.com/store/apps/details?id=com.aibrief.app) and rebuild.
 */
export const APP_SHARE_URL: string = env.VITE_APP_DOWNLOAD_URL || 'https://ai-brief.space';

/** Public website (also hosts the privacy policy page Google Play asks for). */
export const WEBSITE_URL: string = env.VITE_WEBSITE_URL || 'https://ai-brief.space';

/** Shown on the Privacy, Terms and Delete-account screens, and used for "Report" emails. */
export const SUPPORT_EMAIL: string = env.VITE_SUPPORT_EMAIL || 'aibriefin@gmail.com';
