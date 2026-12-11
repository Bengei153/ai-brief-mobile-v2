import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { useAuth } from '../store/authStore';
import { deleteMyAccount } from '../api/account';
import { SUPPORT_EMAIL } from '../config/app';

const errorMessage = (err: unknown): string => {
  const e = err as { status?: number; detail?: string; title?: string; message?: string } | undefined;
  if (e?.status === 400 || e?.status === 401 || e?.status === 403) return e.detail || 'That password is not correct.';
  if (e?.status === 404 || e?.status === 405) return `Account deletion is not available on the server yet. Email ${SUPPORT_EMAIL} and we will delete it for you.`;
  return e?.detail || e?.title || e?.message || 'Something went wrong. Please try again.';
};

/**
 * Delete account. Google Play needs this inside the app AND at a public web address
 * (publish this same screen on the website at /delete-account and use that URL in Play Console).
 */
export const DeleteAccountPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed || !password || busy) return;
    setBusy(true); setError('');
    try {
      await deleteMyAccount(password);
      logout();
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="m-legal listing-page">
      <header>
        <p className="m-greet__date">Account</p>
        <h1 className="font-serif">Delete your account</h1>
      </header>

      <section className="m-warn" aria-label="What happens">
        <AlertTriangle size={20} aria-hidden="true" />
        <div>
          <strong>This cannot be undone.</strong>
          <p>We will permanently remove your profile, interests, bookmarks, follows, reactions, comments, community posts, notifications and learning progress. Any active Premium time is lost. Payment records are kept only as the law and accounting require.</p>
        </div>
      </section>

      {user ? (
        <form className="m-delete" onSubmit={submit}>
          <p>You are signed in as <strong>{user.email}</strong>.</p>
          <label htmlFor="delete-password">Enter your password to confirm</label>
          <input id="delete-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <label className="m-check">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span>I understand my account and data will be deleted permanently.</span>
          </label>
          {error && <p className="m-inline-error" role="alert"><AlertTriangle size={15} aria-hidden="true" />{error}</p>}
          <button type="submit" className="m-btn m-btn--danger" disabled={!confirmed || !password || busy}>
            {busy ? <Loader2 size={17} className="m-spin" aria-hidden="true" /> : <Trash2 size={17} aria-hidden="true" />}
            {busy ? 'Deleting' : 'Delete my account'}
          </button>
        </form>
      ) : (
        <section className="m-delete">
          <p>Sign in to delete your account yourself, in a minute.</p>
          <Link to="/login" state={{ from: '/delete-account' }} className="m-btn m-btn--solid">Sign in</Link>
          <p>Can't sign in? Email <a href={`mailto:${SUPPORT_EMAIL}?subject=Delete%20my%20AI%20Brief%20account`}>{SUPPORT_EMAIL}</a> from the address you registered with, and we will delete your account and data.</p>
        </section>
      )}

      <nav className="m-legal__links" aria-label="Legal">
        <Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms of Use</Link>
      </nav>
    </div>
  );
};
