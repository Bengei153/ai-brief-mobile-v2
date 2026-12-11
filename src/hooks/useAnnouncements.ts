import { useCallback, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getLiveAnnouncements, LiveAnnouncement } from '../api/announcements';
import { announcementKey, getSeenKeys, markAnnouncementsSeen, subscribeSeen } from '../lib/announcementSeen';

// The set is rebuilt from storage on every change, so snapshot by a stable string.
const snapshot = () => JSON.stringify([...getSeenKeys()].sort());

export const useAnnouncements = () => {
  const query = useQuery({
    queryKey: ['announcements'],
    queryFn: getLiveAnnouncements,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
  const seenSnapshot = useSyncExternalStore(subscribeSeen, snapshot, () => '[]');
  const seen = new Set<string>(JSON.parse(seenSnapshot));

  const items: LiveAnnouncement[] = [...(query.data ?? [])].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  const unseen = items.filter((a) => !seen.has(announcementKey(a)));
  const markSeen = useCallback((list: LiveAnnouncement[]) => markAnnouncementsSeen(list), []);

  return {
    items,
    unseen,
    unseenCount: unseen.length,
    popupQueue: unseen.filter((a) => a.showAsPopup),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    markSeen,
    isSeen: (a: LiveAnnouncement) => seen.has(announcementKey(a)),
  };
};
