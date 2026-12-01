export const commentsApi = '/api/article-comments';
export const moderationApi = '/api/comment-moderation';
export const moderationPage = '/quan-ly-binh-luan/';
export const commentsTurnstileAction = 'article_comment';
export const commentNameLimit = 60;
export const commentLengthLimit = 2000;

export const moderationActions = ['approve', 'reply', 'delete'] as const;
export type ModerationAction = typeof moderationActions[number];
export type CommentStatus = 'pending' | 'approved' | 'deleted';

export function isModerationAction(action: unknown): action is ModerationAction {
  return moderationActions.some(value => value === action);
}

export interface PublicComment {
  name: string;
  body: string;
  createdAt: number;
  reply: { body: string; createdAt: number } | null;
}

export interface ModerationComment extends PublicComment {
  status: CommentStatus;
  articleTitle: string;
  articlePath: string;
}
