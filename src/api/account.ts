import { apiClient, isDemoMode, simulateNetworkDelay } from './client';

/**
 * Permanently deletes the signed-in person's account and personal data (Google Play requires this in the app).
 * The password is asked for again so a lost or borrowed phone cannot wipe an account.
 */
export const deleteMyAccount = async (password: string): Promise<void> => {
  if (isDemoMode()) { await simulateNetworkDelay(); return; }
  await apiClient.delete('/me', { data: { password } });
};
