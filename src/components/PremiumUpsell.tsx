/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Sparkles, Loader2, Check } from 'lucide-react';
import { initiatePremiumCheckout } from '../api/premium';
import { isPlayBilling } from '../config/billing';
import { getPremiumPrice, isBillingAvailable, playBillingEnabled, purchasePremium, syncPlayPurchases } from '../billing/playBilling';
import { useAuth } from '../store/authStore';

interface PremiumUpsellProps {
  /** What they were trying to do, worked into the headline — e.g. "build a project page", "chat with Mark". */
  context: string;
  /** Replaces the default paragraph under the headline, e.g. to explain why the free taster ended. */
  intro?: string;
}

export const PremiumUpsell: React.FC<PremiumUpsellProps> = ({ context, intro }) => {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // ---- Google Play Billing (Play Store build) ----
  const [price, setPrice] = useState<string | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!isPlayBilling) return;
    let alive = true;
    (async () => {
      const ok = await isBillingAvailable();
      if (!alive) return;
      setAvailable(ok);
      if (ok) setPrice(await getPremiumPrice());
    })();
    return () => { alive = false; };
  }, []);

  const finishPlayAttempt = async (outcome: Awaited<ReturnType<typeof purchasePremium>>) => {
    if (outcome.status === 'success') {
      setNote('You are Premium. Welcome!');
      await queryClient.invalidateQueries({ queryKey: ['premium-status'] });
    } else if (outcome.status === 'pending') {
      setNote('Your payment is pending. Premium turns on automatically as soon as Google Play confirms it.');
    } else if (outcome.status === 'error') {
      setError(outcome.message);
    }
  };

  const handlePlayUpgrade = async () => {
    if (!user) return;
    setError(null); setNote(null); setIsRedirecting(true);
    await finishPlayAttempt(await purchasePremium(user.id));
    setIsRedirecting(false);
  };

  const handleRestore = async () => {
    setError(null); setNote(null); setIsRedirecting(true);
    const restored = await syncPlayPurchases();
    if (restored) { setNote('Subscription restored.'); await queryClient.invalidateQueries({ queryKey: ['premium-status'] }); }
    else setNote('No active subscription was found for this Google account.');
    setIsRedirecting(false);
  };

  const handleUpgrade = async () => {
    setError(null);
    setIsRedirecting(true);
    try {
      const { checkoutUrl } = await initiatePremiumCheckout();
      // A real top-level navigation, not a fetch — Paystack's hosted checkout can't run
      // inside an iframe or behind an XHR redirect.
      window.location.href = checkoutUrl;
    } catch (err: any) {
      setError(err?.detail || 'Could not start checkout — try again in a moment.');
      setIsRedirecting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white border border-emerald-200 rounded-2xl shadow-sm p-8 text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
        <Sparkles className="w-7 h-7 text-emerald-700" />
      </div>
      <div className="space-y-2">
        <h2 className="font-serif text-2xl font-bold text-stone-900">Go Premium to {context}</h2>
        <p className="text-sm text-stone-500 leading-relaxed">
          {intro ??
            "Premium members can publish a page for anything they've built with AI — chat it through with Mark, or fill it in yourself, then share a link people can actually try, download, or connect to."}
        </p>
      </div>

      <ul className="text-left text-sm text-stone-600 space-y-2 max-w-xs mx-auto">
        <li className="flex items-start gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          Build a page with Mark or the guided form
        </li>
        <li className="flex items-start gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          Share a download, a link, or your own API
        </li>
        <li className="flex items-start gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          Get real visibility in the public Projects feed
        </li>
      </ul>

      {isPlayBilling ? (
        <div className="space-y-3">
          {!playBillingEnabled() || available === false ? (
            <p className="text-sm text-stone-600">Premium is bought in the AI Brief Android app from Google Play. Open the app on your phone to subscribe.</p>
          ) : !user ? (
            <Link to="/login" state={{ from: '/premium' }} className="block w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 px-6 rounded-xl shadow-md text-center">Sign in to subscribe</Link>
          ) : (
            <>
              <button
                onClick={handlePlayUpgrade}
                disabled={isRedirecting || available === null}
                className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-75 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {isRedirecting ? (<><Loader2 className="w-4 h-4 animate-spin" /><span>Working with Google Play...</span></>) : (<span>{price ? `Subscribe for ${price} / month` : 'Subscribe with Google Play'}</span>)}
              </button>
              <button onClick={handleRestore} disabled={isRedirecting} className="text-sm font-semibold text-emerald-800 underline underline-offset-2 cursor-pointer">Restore purchases</button>
              <p className="text-xs text-stone-500 leading-relaxed">Billed monthly through Google Play. Renews automatically until you cancel; cancel any time in Google Play, then Payments and subscriptions, then Subscriptions.</p>
            </>
          )}
          {note && <p className="text-sm font-semibold text-emerald-800" role="status">{note}</p>}
        </div>
      ) : (
      <button
        onClick={handleUpgrade}
        disabled={isRedirecting}
        className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-75 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        {isRedirecting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Redirecting to checkout...</span>
          </>
        ) : (
          <span>Upgrade to Premium</span>
        )}
      </button>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
