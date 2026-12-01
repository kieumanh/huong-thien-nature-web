import { articlePath, articles } from '../data/articles.ts';
import type { CommentStatus, ModerationAction, PublicComment } from '../data/article-comments.ts';
import type { Language } from '../data/site.ts';

interface CommentStatement {
  bind(...values: (string | number | null)[]): CommentStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}

export interface CommentsDatabase {
  prepare(sql: string): CommentStatement;
}

interface CommentContent {
  author_name: string;
  body: string;
  created_at: number;
  reply_body: string | null;
  reply_at: number | null;
}

export interface CommentRow extends CommentContent {
  id: string;
  article_slug: string;
  language: Language;
  status: CommentStatus;
}

const publicColumns = 'author_name, body, created_at, reply_body, reply_at';
export const commentColumns = `id, article_slug, language, status, ${publicColumns}`;
const pageSize = 12;

export function commentArticle(slug: string, language: Language) {
  const article = articles.find(item => item.slug === slug);
  return article ? { title: article.translations[language].title, path: articlePath(language, slug) } : null;
}

export function publicComment(row: CommentContent): PublicComment {
  return {
    name: row.author_name,
    body: row.body,
    createdAt: row.created_at,
    reply: row.reply_body !== null && row.reply_at !== null
      ? { body: row.reply_body, createdAt: row.reply_at } : null,
  };
}

export async function listComments(db: CommentsDatabase, slug: string, language: Language, before: number) {
  const { results } = await db.prepare(`
    SELECT sequence, ${publicColumns} FROM article_comments
    WHERE article_slug = ? AND language = ? AND status = 'approved' AND sequence < ?
    ORDER BY sequence DESC LIMIT ?
  `).bind(slug, language, before, pageSize + 1).all<CommentContent & { sequence: number }>();
  return {
    comments: results.slice(0, pageSize).map(publicComment),
    before: results.length > pageSize ? results[pageSize - 1].sequence : null,
  };
}

export async function saveComment(db: CommentsDatabase, input: {
  id: string; slug: string; language: Language; name: string; body: string;
}, now: number) {
  return db.prepare(`
    INSERT INTO article_comments (id, article_slug, language, author_name, body, created_at, notification_due_at)
    VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING RETURNING id
  `).bind(input.id, input.slug, input.language, input.name, input.body, now, now).first<{ id: string }>();
}

export async function readComment(db: CommentsDatabase, id: string) {
  return db.prepare(`SELECT ${commentColumns} FROM article_comments WHERE id = ?`).bind(id).first<CommentRow>();
}

export async function moderateComment(db: CommentsDatabase, id: string, action: ModerationAction, reply: string) {
  switch (action) {
    case 'approve':
      await db.prepare(`
        UPDATE article_comments SET status = 'approved', notification_due_at = NULL WHERE id = ? AND status = 'pending'
      `).bind(id).run();
      break;
    case 'reply':
      await db.prepare(`
        UPDATE article_comments SET status = 'approved', reply_body = ?, reply_at = ?, notification_due_at = NULL
        WHERE id = ? AND status IN ('pending', 'approved') AND reply_body IS NULL
      `).bind(reply, Date.now(), id).run();
      break;
    case 'delete':
      await db.prepare(`
        UPDATE article_comments SET status = 'deleted', author_name = '', body = '', reply_body = NULL, reply_at = NULL,
          notification_due_at = NULL, notification_email_id = NULL WHERE id = ? AND status <> 'deleted'
      `).bind(id).run();
      break;
  }
  return readComment(db, id);
}
