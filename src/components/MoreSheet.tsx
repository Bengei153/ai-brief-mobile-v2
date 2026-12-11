import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, BarChart3, BellRing, BookOpen, Bookmark, Crown, Layers, LogOut, Megaphone, Moon, Newspaper, PlayCircle,
  GraduationCap, Rocket, Share2, ShieldAlert, Sliders, Sun, Users, X, Wallet,
} from 'lucide-react';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { shareApp } from '../lib/shareApp';
import { APP_VERSION } from '../config/app';

interface Tile { to: string; label: string; hint: string; icon: React.ElementType; tone: string; }

/** Every section of the website, reachable from one place. Nothing the web version has is left out. */
const SECTIONS: Tile[] = [
  { to: '/articles', label: 'Articles', hint: 'News & explainers', icon: Newspaper, tone: 'green' },
  { to: '/videos', label: 'Videos', hint: 'Reviewed picks', icon: PlayCircle, tone: 'rose' },
  { to: '/guides', label: 'Guides', hint: 'Step by step', icon: GraduationCap, tone: 'blue' },
  { to: '/courses', label: 'Courses', hint: 'Learn at your pace', icon: BookOpen, tone: 'amber' },
  { to: '/tools', label: 'Spotlight & tools', hint: 'Tool of the day', icon: Award, tone: 'violet' },
  { to: '/make-money', label: 'Make money', hint: 'Real stories', icon: Wallet, tone: 'green' },
  { to: '/projects', label: 'Projects', hint: 'Build something', icon: Rocket, tone: 'blue' },
  { to: '/showcase', label: 'Community', hint: 'Share & discuss', icon: Users, tone: 'rose' },
  { to: '/benchmarks', label: 'Benchmarks', hint: 'Compare models', icon: BarChart3, tone: 'amber' },
  { to: '/premium', label: 'Premium', hint: 'Unlock everything', icon: Crown, tone: 'violet' },
];

interface MoreSheetProps {
  open: boolean;
  onClose: () => void;
  isActive: (paths: string | string[]) => boolean;
  user: { fullName: string; role: string } | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
}

export const MoreSheet: React.FC<MoreSheetProps> = ({ open, onClose, isActive, user, isDark, onToggleTheme, onLogout }) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ startY: 0, dy: 0, active: false });
  const { unseenCount } = useAnnouncements();
  const [shareNote, setShareNote] = useState('');
  const onShare = async () => {
    const result = await shareApp();
    if (result === 'copied') setShareNote('Link copied');
    else if (result === 'failed') setShareNote('Could not share');
    if (result === 'copied' || result === 'failed') window.setTimeout(() => setShareNote(''), 2500);
  };

  // Drag the handle (or the header) down to dismiss, like any native bottom sheet.
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    const handle = sheet.querySelector<HTMLElement>('[data-drag]');
    if (!handle) return;
    const down = (e: TouchEvent) => { drag.current = { startY: e.touches[0].clientY, dy: 0, active: true }; sheet.style.transition = 'none'; };
    const move = (e: TouchEvent) => {
      if (!drag.current.active) return;
      drag.current.dy = Math.max(0, e.touches[0].clientY - drag.current.startY);
      sheet.style.transform = `translate3d(0, ${drag.current.dy}px, 0)`;
    };
    const up = () => {
      if (!drag.current.active) return;
      drag.current.active = false;
      sheet.style.transition = '';
      if (drag.current.dy > 110) onClose();
      sheet.style.transform = '';
    };
    handle.addEventListener('touchstart', down, { passive: true });
    handle.addEventListener('touchmove', move, { passive: true });
    handle.addEventListener('touchend', up);
    handle.addEventListener('touchcancel', up);
    return () => {
      handle.removeEventListener('touchstart', down); handle.removeEventListener('touchmove', move);
      handle.removeEventListener('touchend', up); handle.removeEventListener('touchcancel', up);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="mobile-drawer-backdrop m-backdrop" onClick={onClose}>
      <div
        ref={sheetRef}
        className="m-sheet"
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="All of AI Brief"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="m-sheet__grab" data-drag aria-hidden="true"><span /></div>
        <div className="m-sheet__head">
          <div>
            <p className="m-sheet__kicker">Explore</p>
            <h2 className="font-serif">Everything in AI Brief</h2>
          </div>
          <button type="button" className="m-icon-btn" aria-label="Close menu" onClick={onClose}><X size={20} aria-hidden="true" /></button>
        </div>

        <nav className="m-sheet__grid" aria-label="Sections">
          {SECTIONS.map((tile, i) => (
            <Link
              key={tile.to}
              to={tile.to}
              onClick={onClose}
              aria-current={isActive(tile.to) ? 'page' : undefined}
              className={`m-tile m-tile--${tile.tone} ${isActive(tile.to) ? 'is-current' : ''}`}
              style={{ ['--m-delay' as any]: `${40 + i * 28}ms` }}
            >
              <span className="m-tile__icon"><tile.icon size={20} aria-hidden="true" /></span>
              <span className="m-tile__label">{tile.label}</span>
              <span className="m-tile__hint">{tile.hint}</span>
            </Link>
          ))}
        </nav>

        <div className="m-sheet__list">
          {user && (
            <Link to="/bookmarks" onClick={onClose} className="m-row"><Bookmark size={19} aria-hidden="true" /><span>Bookmarks</span></Link>
          )}
          {user && (
            <Link to="/my-pages" onClick={onClose} className="m-row"><Layers size={19} aria-hidden="true" /><span>My pages</span></Link>
          )}
          <Link to="/updates" onClick={onClose} className="m-row">
            <Megaphone size={19} aria-hidden="true" /><span>Updates</span>
            {unseenCount > 0 && <span className="m-badge" aria-label={`${unseenCount} new`}>{unseenCount}</span>}
          </Link>
          <button type="button" className="m-row m-row--button" onClick={onShare}>
            <Share2 size={19} aria-hidden="true" /><span>{shareNote || 'Share AI Brief'}</span>
          </button>
          <Link to="/alerts" onClick={onClose} className="m-row"><BellRing size={19} aria-hidden="true" /><span>Content alerts</span></Link>
          {user && (
            <Link to="/settings" onClick={onClose} className="m-row"><Sliders size={19} aria-hidden="true" /><span>Interests</span></Link>
          )}
          {user?.role === 'Admin' && (
            <Link to="/admin" onClick={onClose} className="m-row"><ShieldAlert size={19} aria-hidden="true" /><span>Admin area</span></Link>
          )}
          <button type="button" className="m-row m-row--button" onClick={onToggleTheme} role="switch" aria-checked={isDark}>
            {isDark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
            <span>Dark appearance</span>
            <span className={`m-switch ${isDark ? 'is-on' : ''}`} aria-hidden="true"><i /></span>
          </button>
        </div>

        <nav className="m-sheet__legal" aria-label="About">
          <Link to="/privacy" onClick={onClose}>Privacy</Link>
          <Link to="/terms" onClick={onClose}>Terms</Link>
          {user && <Link to="/delete-account" onClick={onClose}>Delete account</Link>}
          <span>v{APP_VERSION}</span>
        </nav>

        <div className="m-sheet__account">
          {user ? (
            <>
              <div className="m-account">
                <span className="m-avatar" aria-hidden="true">{user.fullName.slice(0, 2).toUpperCase()}</span>
                <div><strong>{user.fullName}</strong><small>{user.role}</small></div>
              </div>
              <button type="button" className="m-btn m-btn--quiet" onClick={() => { onClose(); onLogout(); }}><LogOut size={16} aria-hidden="true" />Sign out</button>
            </>
          ) : (
            <div className="m-sheet__auth">
              <Link to="/login" onClick={onClose} className="m-btn m-btn--outline">Sign in</Link>
              <Link to="/register" onClick={onClose} className="m-btn m-btn--solid">Create account</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
