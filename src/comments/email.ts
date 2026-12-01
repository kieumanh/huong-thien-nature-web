import { configured, type ContactEnv } from '../../functions/_lib/contact.ts';
import { moderationPage, type ModerationAction } from '../data/article-comments.ts';
import { commentArticle, commentColumns, type CommentRow, type CommentsDatabase } from './storage.ts';

export interface CommentEnv extends ContactEnv {
  COMMENTS_DB?: CommentsDatabase;
  COMMENT_ADMIN_EMAIL?: string;
  COMMENT_MODERATION_SECRET?: string;
}

const siteOrigin = 'https://huongthiennature.com';
const secretPattern = /^[a-f0-9]{64}$/;
const encoder = new TextEncoder();
const maxAttempts = 12;
const buttons = [
  { action: 'approve', label: 'Duyệt', background: '#243f32', color: '#fffdf7' },
  { action: 'reply', label: 'Bình luận', background: '#713c63', color: '#fffdf7' },
  { action: 'delete', label: 'Xóa', background: '#f4e5df', color: '#7c392c' },
] as const satisfies ReadonlyArray<{ action: ModerationAction; label: string; background: string; color: string }>;

export function commentSecret(env: CommentEnv) {
  const secret = env.COMMENT_MODERATION_SECRET?.trim() || '';
  return secretPattern.test(secret) ? secret : null;
}

export function commentsConfigured(env: CommentEnv) {
  return Boolean(env.COMMENTS_DB && commentSecret(env) && configured(env, env.COMMENT_ADMIN_EMAIL ?? ''));
}

function signable(id: string) {
  return encoder.encode(`huong-thien-nature:article-comment:${id}`);
}

async function moderationKey(secret: string, usage: KeyUsage) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);
}

export async function signModerationToken(id: string, secret: string) {
  const signature = await crypto.subtle.sign('HMAC', await moderationKey(secret, 'sign'), signable(id));
  return Array.from(new Uint8Array(signature), value => value.toString(16).padStart(2, '0')).join('');
}

export async function verifyModerationToken(id: string, token: string, secret: string) {
  if (!secretPattern.test(token)) return false;
  const signature = Uint8Array.from(token.match(/../g)!, value => Number.parseInt(value, 16));
  return crypto.subtle.verify('HMAC', await moderationKey(secret, 'verify'), signature, signable(id));
}

function escapeHtml(value: string) {
  const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, character => escapes[character]);
}

function emailContent(comment: CommentRow, token: string) {
  const article = commentArticle(comment.article_slug, comment.language);
  const title = article?.title ?? comment.article_slug;
  const articleUrl = article ? siteOrigin + article.path + '#comments' : '';
  const actions = buttons.map(button => ({
    ...button,
    url: siteOrigin + moderationPage + '#' + new URLSearchParams({ action: button.action, id: comment.id, token }),
  }));
  const links = actions.map(({ label, url, background, color }) =>
    `<a href="${escapeHtml(url)}" style="display:inline-block;margin:0 8px 10px 0;padding:12px 18px;border-radius:24px;background:${background};color:${color};text-decoration:none;font-weight:bold">${label}</a>`).join('');
  return {
    subject: 'Hương Thiền Nature · Bình luận mới trong Tản văn',
    text: [
      `Bình luận mới trong “${title}”`, articleUrl, '', comment.author_name, comment.body, '',
      ...actions.map(({ label, url }) => `${label}: ${url}`),
      '', 'Mở liên kết và xác nhận thao tác trên website. Vui lòng giữ riêng email này.',
    ].join('\n'),
    html: `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bình luận mới trong Tản văn</title></head>
<body style="margin:0;background:#fbf6ea;color:#243f32;font:16px/1.6 Arial,sans-serif">
<table role="presentation" width="100%" style="background:#fbf6ea"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" style="max-width:560px;background:#fffdf7;border:1px solid #e2cd9c;border-radius:20px"><tr><td style="padding:24px">
<p style="margin:0;color:#713c63;font-weight:bold">Hương Thiền Nature</p><h1 style="margin:8px 0 12px;font:700 25px/1.3 Georgia,serif">Bình luận mới trong Tản văn</h1>
<p style="margin:0 0 16px">${articleUrl ? `<a href="${escapeHtml(articleUrl)}" style="color:#713c63">${escapeHtml(title)}</a>` : escapeHtml(title)}</p>
<div style="margin:0 0 20px;padding:12px 16px;border-left:3px solid #c88a2c;background:#fbf2dd;word-break:break-word"><strong>${escapeHtml(comment.author_name)}</strong><p style="margin:6px 0 0">${escapeHtml(comment.body).replace(/\n/g, '<br>')}</p></div>
<div>${links}</div><p style="margin:4px 0 0;color:#586557;font-size:14px">Mở liên kết và xác nhận thao tác trên website. Vui lòng giữ riêng email này.</p>
</td></tr></table></td></tr></table></body></html>`,
  };
}

export async function deliverCommentNotifications(env: CommentEnv, id?: string) {
  const db = env.COMMENTS_DB;
  const secret = commentSecret(env);
  if (!db || !secret || !commentsConfigured(env)) return;
  try {
    const due = id ? [{ id }] : (await db.prepare(`
      SELECT id FROM article_comments WHERE status = 'pending' AND notification_due_at <= ? AND notification_attempts < ?
      ORDER BY notification_due_at LIMIT 8
    `).bind(Date.now(), maxAttempts).all<{ id: string }>()).results;
    for (const item of due) {
      const now = Date.now();
      // Reserve the attempt before sending so a simultaneous request and cron cannot both claim it.
      const comment = await db.prepare(`
        UPDATE article_comments SET notification_attempts = notification_attempts + 1,
          notification_due_at = ? + MIN(60, 5 * (1 << notification_attempts)) * 60000
        WHERE id = ? AND status = 'pending' AND notification_due_at <= ? AND notification_attempts < ?
        RETURNING ${commentColumns}
      `).bind(now, item.id, now, maxAttempts).first<CommentRow>();
      if (!comment) continue;
      try {
        const token = await signModerationToken(comment.id, secret);
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY!.trim()}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': `article-comment/${comment.id}`,
          },
          body: JSON.stringify({
            from: env.CONTACT_FROM_EMAIL!.trim(), to: [env.COMMENT_ADMIN_EMAIL!.trim()], ...emailContent(comment, token),
          }),
          signal: AbortSignal.timeout(8_000),
        });
        if (!response.ok) { console.warn('Article comment notification rejected', response.status); continue; }
        const result = await response.json() as { id?: unknown };
        if (typeof result.id !== 'string' || !result.id) { console.warn('Article comment notification receipt missing'); continue; }
        await db.prepare(`
          UPDATE article_comments SET notification_due_at = NULL, notification_email_id = ? WHERE id = ? AND status <> 'deleted'
        `).bind(result.id, comment.id).run();
      } catch {
        console.warn('Article comment notification could not be sent');
      }
    }
  } catch {
    console.warn('Article comment notification queue unavailable');
  }
}
