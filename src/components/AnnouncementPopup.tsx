import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { KIND_META } from '../lib/announcementMeta';
import { useNavigate } from 'react-router-dom';
import { openAnnouncementLink } from '../lib/announcementLink';
import { LiveAnnouncement } from '../api/announcements';

const START_DELAY_MS = 1400;   // let the splash screen and first paint finish before interrupting
const BETWEEN_MS = 450;        // a beat between two queued pop-ups

/**
 * Shows the admin's "pop-up" announcements, one at a time, the first time this phone sees each one
 * (and again if the admin edits it). Anything not shown as a pop-up lives on the Updates screen.
 */
export const AnnouncementPopup: React.FC = () => {
  const { popupQueue, markSeen } = useAnnouncements();
  const navigate = useNavigate();
  const [current, setCurrent] = useState<LiveAnnouncement | null>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const hasShownOnce = useRef(false);

  useEffect(() => {
    if (current || popupQueue.length === 0) return;
    const wait = hasShownOnce.current ? BETWEEN_MS : START_DELAY_MS;
    const timer = window.setTimeout(() => { hasShownOnce.current = true; setCurrent(popupQueue[0]); }, wait);
    return () => window.clearTimeout(timer);
  }, [current, popupQueue]);

  const close = React.useCallback(() => {
    if (current) markSeen([current]);
    setCurrent(null);
  }, [current, markSeen]);

  useEffect(() => {
    if (!current) return;
    primaryRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, close]);

  if (!current) return null;
  const meta = KIND_META[current.kind] ?? KIND_META.General;
  const Icon = meta.icon;
  const hasButton = Boolean(current.buttonLabel && current.buttonUrl);

  // The `mobile-drawer-backdrop` class lets the Android back button dismiss this like any sheet.
  return (
    <div className="mobile-drawer-backdrop m-backdrop m-backdrop--center" onClick={close}>
      <div className="m-announce" role="dialog" aria-modal="true" aria-labelledby="announce-title" onClick={(e) => e.stopPropagation()}>
        {current.imageUrl && <img className="m-announce__img" src={current.imageUrl} alt="" decoding="async" />}
        <button type="button" className="m-announce__close" onClick={close} aria-label="Close announcement"><X size={18} aria-hidden="true" /></button>
        <div className="m-announce__body">
          <span className={`m-kind m-kind--${meta.tone}`}><Icon size={14} aria-hidden="true" />{meta.label}</span>
          <h2 id="announce-title" className="font-serif">{current.title}</h2>
          <p>{current.message}</p>
          <div className="m-announce__actions">
            {hasButton && (
              <button
                ref={primaryRef}
                type="button"
                className="m-btn m-btn--solid"
                onClick={() => { markSeen([current]); openAnnouncementLink(current.buttonUrl!, navigate); setCurrent(null); }}
              >
                {current.buttonLabel}<ExternalLink size={16} aria-hidden="true" />
              </button>
            )}
            <button ref={hasButton ? undefined : primaryRef} type="button" className={`m-btn ${hasButton ? 'm-btn--quiet' : 'm-btn--solid'}`} onClick={close}>
              {hasButton ? 'Not now' : 'Got it'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
