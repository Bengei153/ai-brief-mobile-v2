import { APP_NAME, APP_SHARE_URL } from '../config/app';

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

/** Opens the phone's share sheet with the app link; falls back to copying the link. */
export const shareApp = async (): Promise<ShareResult> => {
  const text = `${APP_NAME}: AI news, tools and learning in one calm app. Get it here:`;
  try {
    if (navigator.share) {
      await navigator.share({ title: APP_NAME, text, url: APP_SHARE_URL });
      return 'shared';
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return 'cancelled';
  }
  try {
    await navigator.clipboard.writeText(`${text} ${APP_SHARE_URL}`);
    return 'copied';
  } catch {
    return 'failed';
  }
};
