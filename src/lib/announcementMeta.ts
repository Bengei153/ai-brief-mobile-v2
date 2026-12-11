import { Gift, Heart, Megaphone, Sparkles } from 'lucide-react';
import { AnnouncementKind } from '../api/announcements';

/** The label and icon for each kind of announcement (the backend says the kind drives nothing else). */
export const KIND_META: Record<AnnouncementKind, { label: string; icon: typeof Megaphone; tone: string }> = {
  General: { label: 'Announcement', icon: Megaphone, tone: 'green' },
  NewFeature: { label: 'New feature', icon: Sparkles, tone: 'violet' },
  Promo: { label: 'Offer', icon: Gift, tone: 'amber' },
  Social: { label: 'Community', icon: Heart, tone: 'rose' },
};

export const timeAgo = (iso: string): string => {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const mins = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 14) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
