/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getShowcaseComments, createShowcaseComment, deleteShowcaseComment } from '../api/showcase';
import { useAuth } from '../store/authStore';
import { CommentThread } from './CommentThread';

export const ShowcaseCommentSection: React.FC<{ showcasePostId: string }> = ({ showcasePostId }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ['showcase-comments', showcasePostId];

  const { data: comments, isLoading, isError, refetch } = useQuery({
    queryKey: key,
    queryFn: () => getShowcaseComments(showcasePostId),
    enabled: !!showcasePostId,
  });

  const createMutation = useMutation({
    mutationFn: ({ body, imageUrl }: { body: string; imageUrl: string | null }) => createShowcaseComment(showcasePostId, body, imageUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteShowcaseComment,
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
      contentLabel="community comment"
    />
  );
};
