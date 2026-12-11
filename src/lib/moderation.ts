import { useSyncExternalStore } from 'react';
import { SUPPORT_EMAIL } from '../config/app';

/**
 * Safety tools Google Play expects in any app with user comments:
 *  - Block: hides a person's comments on this phone (kept on the device, instantly reversible).
 *  - Report: opens a prepared email to support with the details, so the team can review and remove content.
 */
const KEY = 'aibrief_blocked_authors';
const EVENT = 'aibrief:blocked-changed';

export type BlockedMap = Record<string, string>; // authorId -> display name

const read = (): BlockedMap => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
};
const write = (map: BlockedMap) => {
  try { localStorage.setItem(KEY, JSON.stringify(map)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
};

export const blockAuthor = (id: string, name: string) => write({ ...read(), [id]: name });
export const unblockAll = () => write({});

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb); window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb); };
};
export const useBlockedAuthors = (): BlockedMap => JSON.parse(useSyncExternalStore(subscribe, () => JSON.stringify(read()), () => '{}'));

export const REPORT_REASONS = ['Spam or scam', 'Hateful or abusive', 'Sexual or violent', 'Something else'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface ReportInput {
  what: string;          // e.g. "article comment"
  contentId: string;
  authorName?: string;
  excerpt?: string;
  reason: ReportReason;
  pageUrl?: string;
}

/** Opens the email app with a ready-to-send report. */
export const sendReport = (r: ReportInput): void => {
  const subject = `AI Brief report: ${r.what} (${r.reason})`;
  const body = [
    'Please review this content.', '',
    `Type: ${r.what}`, `Reason: ${r.reason}`,
    r.authorName ? `Author: ${r.authorName}` : '',
    `Content ID: ${r.contentId}`,
    r.pageUrl ? `Where: ${r.pageUrl}` : '',
    r.excerpt ? `Text: "${r.excerpt.slice(0, 280)}"` : '',
    '', 'Anything else you want us to know:',
  ].filter((line, i, all) => line !== '' || all[i - 1] !== '').join('\n');
  window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
