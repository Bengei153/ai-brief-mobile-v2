/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getComments, createComment, deleteComment } from '../api/comments';
import { useAuth } from '../store/authStore';
import { CommentThread } from './CommentThread';

/** Comments on an article. Shares the ['comments', id] query with the action bar so the count is always live. */
export const CommentSection: React.FC<{ articleId: string }> = ({ articleId }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ['comments', articleId];

  const { data: comments, isLoading, isError, refetch } = useQuery({
    queryKey: key,
    queryFn: () => getComments(articleId),
    enabled: !!articleId,
  });

  const createMutation = useMutation({
    mutationFn: ({ body, imageUrl }: { body: string; imageUrl: string | null }) => createComment(articleId, body, imageUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteComment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  return (
    <CommentThread
      comments={comments}
      isLoading={isLoading}
      loadError={isError}
      onRetry={() => void refetch()}
      user={user}
      isPosting={createMutation.isPending}
      postError={createMutation.error}
      onPost={async (body, imageUrl) => { await createMutation.mutateAsync({ body, imageUrl }); }}
      onDelete={(id) => deleteMutation.mutate(id)}
      isDeleting={deleteMutation.isPending}
      contentLabel="article comment"
    />
  );
};
