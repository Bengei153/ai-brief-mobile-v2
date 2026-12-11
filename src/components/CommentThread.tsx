import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, Flag, Loader2, LogIn, MessageCircle, Send, Trash2, UserX } from 'lucide-react';
import { Comment } from '../types/api';
import { ImageUploadWidget } from './ImageUploadWidget';
import { REPORT_REASONS, ReportReason, blockAuthor, sendReport, unblockAll, useBlockedAuthors } from '../lib/moderation';

export const errorText = (err: unknown): string => {
  const e = err as { detail?: string; title?: string; message?: string; status?: number } | undefined;
  if (e?.status === 401) return 'Your session has ended. Please sign in again to comment.';
  return e?.detail || e?.title || e?.message || 'Something went wrong. Please try again.';
};

const timeAgo = (iso: string): string => {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const mins = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const HUES = [152, 200, 262, 18, 330, 38, 176];
const hueFor = (name: string) => HUES[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length];

interface CommentThreadProps {
  comments: Comment[] | undefined;
  isLoading: boolean;
  loadError: boolean;
  onRetry: () => void;
  user: { id: string; fullName: string; role: string } | null;
  isPosting: boolean;
  postError: unknown;
  onPost: (body: string, imageUrl: string | null) => Promise<void>;
  onDelete: (commentId: string) => void;
  isDeleting: boolean;
  /** What these comments are, for reports: "article comment" or "community comment". */
  contentLabel?: string;
}

/** One comment experience for articles and community posts, designed for a phone. */
export const CommentThread: React.FC<CommentThreadProps> = ({
  comments, isLoading, loadError, onRetry, user, isPosting, postError, onPost, onDelete, isDeleting, contentLabel = 'comment',
}) => {
  const location = useLocation();
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportedId, setReportedId] = useState<string | null>(null);
  const blocked = useBlockedAuthors();
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const MAX = 2000;

  // The textarea grows with what is typed (up to a cap) instead of scrolling inside a tiny box.
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [body]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text || isPosting) return;
    try {
      await onPost(text, imageUrl);
      setBody('');
      setImageUrl(null);
    } catch { /* the error is shown under the box and the draft is kept so nothing is lost */ }
  };

  const visibleComments = (comments ?? []).filter((c) => !blocked[c.authorId]);
  const hiddenCount = (comments?.length ?? 0) - visibleComments.length;
  const count = visibleComments.length;

  return (
    <section className="m-comments" id="comments" aria-labelledby="comments-title">
      <header className="m-comments__head">
        <h2 id="comments-title" className="font-serif"><MessageCircle size={20} aria-hidden="true" />Discussion</h2>
        {count > 0 && <span className="m-comments__count" aria-label={`${count} comments`}>{count}</span>}
      </header>

      {user ? (
        <form className="m-composer" onSubmit={submit}>
          <span className="m-avatar" aria-hidden="true" style={{ ['--hue' as any]: hueFor(user.fullName) }}>{user.fullName.slice(0, 1).toUpperCase()}</span>
          <div className="m-composer__field">
            <label className="m-sr" htmlFor="comment-body">Write a comment</label>
            <textarea
              id="comment-body"
              ref={areaRef}
              value={body}
              rows={1}
              maxLength={MAX}
              placeholder="Add to the discussion…"
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="m-composer__tools">
              <ImageUploadWidget folder="Comments" currentUrl={imageUrl} onUploaded={(url) => setImageUrl(url || null)} />
              <span className={`m-composer__count ${body.length > MAX - 150 ? 'is-near' : ''}`}>{body.length > 0 ? `${body.length}/${MAX}` : ''}</span>
              <button type="submit" className="m-btn m-btn--solid m-btn--sm" disabled={isPosting || !body.trim()}>
                {isPosting ? <Loader2 size={16} className="m-spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                {isPosting ? 'Posting' : 'Post'}
              </button>
            </div>
            {postError ? (
              <p className="m-inline-error" role="alert"><AlertCircle size={15} aria-hidden="true" />{errorText(postError)}</p>
            ) : null}
          </div>
        </form>
      ) : (
        <div className="m-signin-card">
          <LogIn size={20} aria-hidden="true" />
          <p>Sign in to join the discussion.</p>
          <Link to="/login" state={{ from: location.pathname }} className="m-btn m-btn--solid m-btn--sm">Sign in</Link>
        </div>
      )}

      {isLoading ? (
        <div className="m-comments__list" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="m-comment m-comment--skeleton"><span className="m-skel m-skel--avatar" /><div><span className="m-skel m-skel--line m-skel--short" /><span className="m-skel m-skel--line" /></div></div>
          ))}
        </div>
      ) : loadError ? (
        <div className="m-empty" role="alert">
          <AlertCircle size={22} aria-hidden="true" />
          <p>Comments couldn’t load.</p>
          <button type="button" className="m-btn m-btn--outline m-btn--sm" onClick={onRetry}>Try again</button>
        </div>
      ) : count === 0 && hiddenCount === 0 ? (
        <div className="m-empty">
          <MessageCircle size={22} aria-hidden="true" />
          <p>No comments yet. Start the conversation.</p>
        </div>
      ) : (
        <ul className="m-comments__list">
          {visibleComments.map((comment, i) => {
            const canDelete = !!user && (user.id === comment.authorId || user.role === 'Admin');
            return (
              <li key={comment.id} className="m-comment" style={{ ['--m-delay' as any]: `${Math.min(i, 6) * 40}ms` }}>
                <span className="m-avatar" aria-hidden="true" style={{ ['--hue' as any]: hueFor(comment.authorName) }}>{comment.authorName.slice(0, 1).toUpperCase()}</span>
                <div className="m-comment__main">
                  <div className="m-comment__meta">
                    <strong>{comment.authorName}</strong>
                    <time dateTime={comment.created}>{timeAgo(comment.created)}</time>
                  </div>
                  <p className="m-comment__body">{comment.body}</p>
                  {comment.imageUrl && <img className="m-comment__image" src={comment.imageUrl} alt="Attached to comment" loading="lazy" />}
                  {canDelete && (
                    confirmId === comment.id ? (
                      <div className="m-comment__confirm" role="group" aria-label="Confirm delete">
                        <span>Delete this comment?</span>
                        <button type="button" className="m-link-danger" disabled={isDeleting} onClick={() => { onDelete(comment.id); setConfirmId(null); }}>Delete</button>
                        <button type="button" className="m-link" onClick={() => setConfirmId(null)}>Keep</button>
                      </div>
                    ) : (
                      <button type="button" className="m-comment__delete" onClick={() => setConfirmId(comment.id)} aria-label="Delete comment"><Trash2 size={14} aria-hidden="true" />Delete</button>
                    )
                  )}
                  {user && user.id !== comment.authorId && (
                    reportingId === comment.id ? (
                      <div className="m-report" role="group" aria-label="Report this comment">
                        <span>Why are you reporting it?</span>
                        <div className="m-report__reasons">
                          {REPORT_REASONS.map((reason: ReportReason) => (
                            <button key={reason} type="button" className="m-chip m-chip--small" onClick={() => {
                              sendReport({ what: `${contentLabel}`, contentId: comment.id, authorName: comment.authorName, excerpt: comment.body, reason, pageUrl: window.location.href });
                              setReportingId(null); setReportedId(comment.id);
                            }}>{reason}</button>
                          ))}
                          <button type="button" className="m-link" onClick={() => setReportingId(null)}>Cancel</button>
                        </div>
                      </div>
                    ) : reportedId === comment.id ? (
                      <p className="m-report__thanks" role="status">Report prepared. Send the email and we will review it.</p>
                    ) : (
                      <div className="m-comment__tools">
                        <button type="button" className="m-comment__delete" onClick={() => setReportingId(comment.id)} aria-label={`Report comment by ${comment.authorName}`}><Flag size={14} aria-hidden="true" />Report</button>
                        <button type="button" className="m-comment__delete" onClick={() => { if (window.confirm(`Hide all comments from ${comment.authorName} on this device?`)) blockAuthor(comment.authorId, comment.authorName); }} aria-label={`Block ${comment.authorName}`}><UserX size={14} aria-hidden="true" />Block</button>
                      </div>
                    )
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {hiddenCount > 0 && (
        <p className="m-hidden-note">{hiddenCount} comment{hiddenCount === 1 ? '' : 's'} hidden from people you blocked. <button type="button" className="m-link" onClick={unblockAll}>Unblock all</button></p>
      )}
    </section>
  );
};
