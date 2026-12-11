/**
 * Each phone remembers which announcements it has already shown, as "id:revision".
 * The server bumps `revision` when an admin edits (or re-activates) an announcement, so edited ones appear again.
 */
const KEY = 'aibrief_seen_announcements';
const EVENT = 'aibrief:announcements-seen';
const MAX_REMEMBERED = 200;

export interface HasRevision { id: string; revision: number; }
export const announcementKey = (a: HasRevision): string => `${a.id}:${a.revision}`;

const read = (): string[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch { return []; }
};

export const getSeenKeys = (): Set<string> => new Set(read());

export const markAnnouncementsSeen = (items: HasRevision[]): void => {
  if (items.length === 0) return;
  const seen = read();
  const have = new Set(seen);
  let changed = false;
  for (const item of items) {
    const key = announcementKey(item);
    if (!have.has(key)) { seen.push(key); have.add(key); changed = true; }
  }
  if (!changed) return;
  try { localStorage.setItem(KEY, JSON.stringify(seen.slice(-MAX_REMEMBERED))); } catch { /* storage blocked: it will simply show again */ }
  window.dispatchEvent(new Event(EVENT));
};

/** Lets components re-render when something is marked seen, from this tab or another. */
export const subscribeSeen = (listener: () => void): (() => void) => {
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  return () => { window.removeEventListener(EVENT, listener); window.removeEventListener('storage', listener); };
};
