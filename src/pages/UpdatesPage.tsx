import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Share2, BellOff, RefreshCw } from 'lucide-react';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { KIND_META, timeAgo } from '../lib/announcementMeta';
import { useNavigate } from 'react-router-dom';
import { openAnnouncementLink } from '../lib/announcementLink';
import { shareApp } from '../lib/shareApp';
import { Reveal } from '../components/Reveal';
import { APP_VERSION } from '../config/app';

/** Every announcement that is live right now. Works for signed-out visitors too. */
export const UpdatesPage: React.FC = () => {
  const { items, isLoading, isError, refetch, markSeen, isSeen } = useAnnouncements();
  const [shareNote, setShareNote] = useState('');
  const navigate = useNavigate();
  // Remember which were new when the screen opened, so the "New" tags stay while it is open.
  const newOnOpen = useRef<Set<string> | null>(null);
  if (newOnOpen.current === null && !isLoading) newOnOpen.current = new Set(items.filter((a) => !isSeen(a)).map((a) => a.id));

  useEffect(() => { if (!isLoading && items.length > 0) markSeen(items); }, [isLoading, items, markSeen]);

  const onShare = async () => {
    const result = await shareApp();
    setShareNote(result === 'copied' ? 'Link copied. Paste it anywhere.' : result === 'failed' ? 'Could not share from here.' : '');
    if (result === 'copied' || result === 'failed') window.setTimeout(() => setShareNote(''), 3000);
  };

  return (
    <div className="m-updates listing-page">
      <header className="m-updates__head">
        <p className="m-greet__date">What is new</p>
        <h1 className="font-serif">Updates</h1>
        <p className="m-greet__sub">News about AI Brief and the app, straight from the team.</p>
      </header>

      {isLoading ? (
        <div className="m-stack" aria-busy="true">
          {[0, 1].map((i) => <div key={i} className="m-card-skel"><span className="m-skel m-skel--pill" /><span className="m-skel m-skel--title" /><span className="m-skel m-skel--line" /><span className="m-skel m-skel--line m-skel--short" /></div>)}
        </div>
      ) : isError ? (
        <div className="m-empty" role="alert">
          <RefreshCw size={22} aria-hidden="true" />
          <p>Updates could not load.</p>
          <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={() => void refetch()}>Try again</button>
        </div>
      ) : items.length === 0 ? (
        <div className="m-empty"><BellOff size={22} aria-hidden="true" /><p>Nothing new right now. We will post here when there is news.</p></div>
      ) : (
        <ul className="m-updates__list">
          {items.map((a, i) => {
            const meta = KIND_META[a.kind] ?? KIND_META.General;
            const Icon = meta.icon;
            const isNew = newOnOpen.current?.has(a.id);
            return (
              <Reveal as="li" key={a.id} index={i} className="m-update">
                {a.imageUrl && <img className="m-update__img" src={a.imageUrl} alt="" loading="lazy" decoding="async" />}
                <div className="m-update__meta">
                  <span className={`m-kind m-kind--${meta.tone}`}><Icon size={14} aria-hidden="true" />{meta.label}</span>
                  {isNew && <span className="m-new">New</span>}
                  <time dateTime={a.publishedAt}>{timeAgo(a.publishedAt)}</time>
                </div>
                <h2 className="font-serif">{a.title}</h2>
                <p>{a.message}</p>
                {a.buttonLabel && a.buttonUrl && (
                  <button type="button" className="m-btn m-btn--solid m-btn--sm" onClick={() => openAnnouncementLink(a.buttonUrl!, navigate)}>
                    {a.buttonLabel}<ExternalLink size={15} aria-hidden="true" />
                  </button>
                )}
              </Reveal>
            );
          })}
        </ul>
      )}

      <section className="m-sharecard" aria-label="Share the app">
        <div>
          <h2 className="font-serif">Enjoying AI Brief?</h2>
          <p>Send it to a friend who is curious about AI.</p>
        </div>
        <button type="button" className="m-btn m-btn--light" onClick={onShare}><Share2 size={17} aria-hidden="true" />Share the app</button>
        {shareNote && <p className="m-sharecard__note" role="status">{shareNote}</p>}
      </section>
      <p className="m-version">AI Brief v{APP_VERSION}</p>
    </div>
  );
};
