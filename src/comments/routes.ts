import { json, readBody, validRequestId, verifyTurnstile } from '../../functions/_lib/contact.ts';
import { commentLengthLimit, commentNameLimit, commentsTurnstileAction, isModerationAction } from '../data/article-comments.ts';
import { commentSecret, commentsConfigured, deliverCommentNotifications, verifyModerationToken, type CommentEnv } from './email.ts';
import { commentArticle, listComments, moderateComment, publicComment, readComment, saveComment } from './storage.ts';

export interface CommentContext { waitUntil(promise: Promise<unknown>): void }

function problem(code: string, status: number) {
  return json({ ok: false, code }, status);
}

async function postedFields(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    return problem('invalid_origin', 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return problem('invalid_content_type', 415);
  }
  try {
    const value = await readBody(request, 16_384);
    return typeof value === 'object' && value && !Array.isArray(value)
      ? value as Record<string, unknown> : problem('invalid_data', 422);
  } catch (error) {
    return error instanceof RangeError ? problem('body_too_large', 413) : problem('invalid_data', 400);
  }
}

function commentText(input: unknown) {
  if (typeof input !== 'string') return '';
  const value = input.trim().replace(/\r\n?/g, '\n');
  return value && value.length <= commentLengthLimit && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) ? value : '';
}

export async function handleArticleComments(request: Request, env: CommentEnv, ctx?: CommentContext) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    return json({ ok: false, code: 'method_not_allowed' }, 405, { Allow: 'GET, POST' });
  }
  const db = env.COMMENTS_DB;
  try {
    if (request.method === 'GET') {
      const { searchParams } = new URL(request.url);
      const slug = searchParams.get('article');
      const language = searchParams.get('lang');
      if (!slug || (language !== 'vi' && language !== 'en') || !commentArticle(slug, language)) return problem('not_found', 404);
      const cursor = searchParams.get('before');
      const before = cursor === null ? Number.MAX_SAFE_INTEGER : Number(cursor);
      if (cursor !== null && (!/^\d+$/.test(cursor) || !Number.isSafeInteger(before) || before < 1)) return problem('invalid_data', 422);
      if (!db) return problem('unavailable', 503);
      return json({
        ok: true, ...await listComments(db, slug, language, before),
        siteKey: commentsConfigured(env) ? env.TURNSTILE_SITE_KEY!.trim() : null,
      });
    }

    const fields = await postedFields(request);
    if (fields instanceof Response) return fields;
    const { article: slug, language, requestId, turnstileToken, consent, website } = fields;
    const name = typeof fields.name === 'string' ? fields.name.trim() : '';
    const body = commentText(fields.body);
    if (typeof slug !== 'string' || (language !== 'vi' && language !== 'en') || !commentArticle(slug, language)
      || !name || name.length > commentNameLimit || /[\u0000-\u001f\u007f]/.test(name) || !body
      || typeof requestId !== 'string' || !validRequestId(requestId) || consent !== true || website !== ''
      || typeof turnstileToken !== 'string' || !turnstileToken.trim() || turnstileToken.length > 2048) {
      return problem('invalid_data', 422);
    }
    if (!db || !commentsConfigured(env)) return problem('unavailable', 503);
    const verification = await verifyTurnstile(request, env.TURNSTILE_SECRET_KEY!, turnstileToken, commentsTurnstileAction);
    if (verification === 'unavailable') return problem('unavailable', 503);
    if (verification !== 'verified') return problem('verification_failed', 400);
    const id = requestId.toLowerCase();
    const saved = await saveComment(db, { id, slug, language, name, body }, Date.now());
    if (saved && ctx) ctx.waitUntil(deliverCommentNotifications(env, id));
    return json({ ok: true }, 202);
  } catch {
    console.warn('Article comments request unavailable');
    return problem('unavailable', 503);
  }
}

export async function handleCommentModeration(request: Request, env: CommentEnv) {
  if (request.method !== 'POST') return json({ ok: false, code: 'method_not_allowed' }, 405, { Allow: 'POST' });
  try {
    const fields = await postedFields(request);
    if (fields instanceof Response) return fields;
    const { id, token, action } = fields;
    const reply = commentText(fields.reply);
    if (typeof id !== 'string' || !validRequestId(id) || typeof token !== 'string'
      || (action !== 'view' && !isModerationAction(action)) || (action === 'reply' && !reply)) return problem('invalid_data', 422);

    const db = env.COMMENTS_DB;
    const secret = commentSecret(env);
    if (!db || !secret) return problem('unavailable', 503);
    if (!await verifyModerationToken(id, token, secret)) return problem('invalid_link', 403);
    const comment = action === 'view' ? await readComment(db, id) : await moderateComment(db, id, action, reply);
    if (!comment) return problem('invalid_link', 404);
    const article = commentArticle(comment.article_slug, comment.language);
    return json({ ok: true, comment: {
      ...publicComment(comment), status: comment.status, articleTitle: article?.title ?? comment.article_slug, articlePath: article?.path ?? '',
    } });
  } catch {
    console.warn('Article comment moderation unavailable');
    return problem('unavailable', 503);
  }
}
