import React from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, MessageCircle } from 'lucide-react';
import { getComments } from '../api/comments';
import { ShareMenu } from './ShareMenu';
import { ArticleDetail } from '../types/api';

interface ArticleActionBarProps {
  article: ArticleDetail;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

/**
 * Pinned above the tab bar while reading, so comments, saving and sharing are one tap away
 * instead of sitting at the bottom of a long article.
 */
export const ArticleActionBar: React.FC<ArticleActionBarProps> = ({ article, isBookmarked, onToggleBookmark }) => {
  const { data: comments } = useQuery({ queryKey: ['comments', article.id], queryFn: () => getComments(article.id) });
  const count = comments?.length ?? 0;

  const jumpToComments = () => {
    const el = document.getElementById('comments');
    el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => document.getElementById('comment-body')?.focus({ preventScroll: true }), 450);
  };

  // Portalled to <body>: an ancestor running the page-enter animation would otherwise become the containing block of `position: fixed`.
  return createPortal(
    <div className="m-actionbar" role="toolbar" aria-label="Article actions">
      <button type="button" className="m-actionbar__primary" onClick={jumpToComments}>
        <MessageCircle size={18} aria-hidden="true" />
        <span>{count > 0 ? `${count} comment${count === 1 ? '' : 's'}` : 'Comment'}</span>
      </button>
      <button
        type="button"
        className={`m-actionbar__icon ${isBookmarked ? 'is-on' : ''}`}
        onClick={onToggleBookmark}
        aria-pressed={isBookmarked}
        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark this article'}
        id="bookmark-detail-btn"
      >
        <Bookmark size={19} aria-hidden="true" />
      </button>
      <ShareMenu
        variant="icon"
        className="m-actionbar__share"
        contentType="Article"
        contentId={article.id}
        slug={article.slug}
        title={article.title}
        summary={article.summary}
        thumbnailUrl={article.coverImageUrl}
      />
    </div>,
    document.body,
  );
};
