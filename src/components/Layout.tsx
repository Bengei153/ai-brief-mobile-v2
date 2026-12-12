/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { BellRing, BookOpen, ChevronLeft, Compass, Home, Layers, LayoutGrid, ShieldAlert, Sparkles } from 'lucide-react';
import { StreakBadge } from './StreakBadge';
import { NotificationBell } from './NotificationBell';
import { MoreSheet } from './MoreSheet';
import { AnnouncementPopup } from './AnnouncementPopup';
import { OfflineBanner } from './OfflineBanner';
import { PlayBillingSync } from './PlayBillingSync';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { useExperience, useNavigationDialog } from '../hooks/useExperience';
import { trackSiteVisit } from '../api/analytics';

type ThemeMode = 'light' | 'dark';

const getInitialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'light';
  let storedTheme: string | null = null;
  try { storedTheme = window.localStorage.getItem('ai-brief-theme'); } catch { /* Use system preference. */ }
  if (storedTheme === 'dark' || storedTheme === 'light') return storedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// The five places a thumb reaches most. Everything else lives in the "More" sheet.
const TABS = [
  { key: 'home', to: '/', label: 'Home', icon: Home, match: ['/'], exact: true },
  { key: 'discover', to: '/articles', label: 'Discover', icon: Compass, match: ['/articles'] },
  { key: 'learn', to: '/courses', label: 'Learn', icon: BookOpen, match: ['/courses', '/videos', '/guides', '/tutorials'] },
  { key: 'tools', to: '/tools', label: 'Tools', icon: Layers, match: ['/tools'] },
] as const;

// Top-level screens show the brand; deeper screens (an article, a video, a post) show a back button instead.
const TOP_LEVEL = new Set(['/', '/articles', '/courses', '/videos', '/guides', '/tools', '/make-money', '/projects', '/showcase', '/benchmarks', '/premium', '/bookmarks', '/alerts', '/me', '/settings', '/login', '/register', '/admin', '/my-pages', '/create', '/updates', '/privacy', '/terms', '/delete-account']);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const { unseenCount } = useAnnouncements();
  useExperience(location.pathname);
  useNavigationDialog(isMoreOpen, () => setIsMoreOpen(false));
  useEffect(() => { setIsMoreOpen(false); }, [location.pathname]);
  // One "visit" per app session, for the admin analytics.
  useEffect(() => { trackSiteVisit(); }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem('ai-brief-theme', theme); } catch { /* Storage can be blocked. */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#11100f' : '#faf9f6');
  }, [theme]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (paths: string | string[]) => {
    const candidates = Array.isArray(paths) ? paths : [paths];
    return candidates.some((path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)));
  };

  const activeTab = TABS.findIndex((tab) => ('exact' in tab && tab.exact ? location.pathname === '/' : isActive([...tab.match])));
  // Not one of the four tabs (Community, Projects, Premium…): the "More" tab owns the highlight.
  const indicatorIndex = isMoreOpen ? TABS.length : activeTab === -1 ? TABS.length : activeTab;
  const isDeep = !TOP_LEVEL.has(location.pathname);
  const isDark = theme === 'dark';

  return (
    <div className="editorial-shell m-shell font-sans antialiased">
      <header className="site-header m-appbar">
        <div className="m-appbar__inner">
          {isDeep ? (
            <button type="button" className="m-icon-btn m-appbar__back" onClick={() => navigate(-1)} aria-label="Go back">
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
          ) : (
            <Link to="/" className="brand-lockup m-brand select-none" aria-label="AI Brief home">
              <span className="m-brand__mark" aria-hidden="true"><Sparkles size={16} /></span>
              <span className="m-brand__name font-serif">AI <span>Brief</span></span>
            </Link>
          )}

          <div className="m-appbar__actions">
            {user && <StreakBadge variant="compact" />}
            {user && <NotificationBell />}
            {!user && (
              <Link to="/alerts" className="m-icon-btn" aria-label="Content alerts"><BellRing size={20} aria-hidden="true" /></Link>
            )}
            {user?.role === 'Admin' && (
              <Link to="/admin" className="m-icon-btn" aria-label="Admin area" id="admin-dashboard-btn"><ShieldAlert size={20} aria-hidden="true" /></Link>
            )}
            {user ? (
              <Link to="/me" className="m-avatar m-avatar--button" aria-label="Your profile">{user.fullName.slice(0, 2).toUpperCase()}</Link>
            ) : (
              <Link to="/login" className="m-btn m-btn--solid m-btn--sm">Sign in</Link>
            )}
          </div>
        </div>
      </header>

      <main className="editorial-main" id="main-content" tabIndex={-1}>
        <div key={location.pathname} className="m-page">{children}</div>
      </main>

      <OfflineBanner />
      <PlayBillingSync />
      <AnnouncementPopup />
      <MoreSheet
        open={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        isActive={isActive}
        user={user}
        isDark={isDark}
        onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        onLogout={handleLogout}
      />

      <nav className="mobile-bottom-nav m-tabbar" id="mobile-bottom-navigation" aria-label="Quick navigation" style={{ ['--i' as any]: indicatorIndex }}>
        <span className="m-tabbar__indicator" aria-hidden="true" />
        {TABS.map((tab, i) => (
          <Link key={tab.key} to={tab.to} aria-current={i === activeTab && !isMoreOpen ? 'page' : undefined} className={`m-tab ${i === indicatorIndex ? 'is-active' : ''}`}>
            <tab.icon size={21} strokeWidth={i === indicatorIndex ? 2.3 : 1.9} aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        ))}
        <button type="button" className={`m-tab ${indicatorIndex === TABS.length ? 'is-active' : ''}`} onClick={() => setIsMoreOpen(true)} aria-label={unseenCount > 0 ? `More: all sections and settings, ${unseenCount} new update${unseenCount === 1 ? '' : 's'}` : 'More: all sections and settings'} aria-haspopup="dialog" aria-controls="mobile-navigation">
          <span className="m-tab__icon">
            <LayoutGrid size={21} strokeWidth={indicatorIndex === TABS.length ? 2.3 : 1.9} aria-hidden="true" />
            {unseenCount > 0 && <i className="m-dot" aria-hidden="true" />}
          </span>
          <span>More</span>
        </button>
      </nav>
    </div>
  );
};
