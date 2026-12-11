import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../store/authStore';
import { playBillingEnabled, syncPlayPurchases } from '../billing/playBilling';

/**
 * Play Store build only: once per app launch (and each time you sign in), re-check Google subscriptions with the server.
 * That is how a renewal, or a purchase whose first check failed (no signal), reaches your account without any extra tap.
 */
export const PlayBillingSync: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user || !playBillingEnabled()) return;
    const timer = window.setTimeout(async () => {
      if (await syncPlayPurchases()) await queryClient.invalidateQueries({ queryKey: ['premium-status'] });
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [user?.id, queryClient]);

  return null;
};
