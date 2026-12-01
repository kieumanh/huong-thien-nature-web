import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test, { type TestContext } from 'node:test';
import worker from '../src/worker.ts';
import { signModerationToken } from '../src/comments/email.ts';
import type { CommentsDatabase } from '../src/comments/storage.ts';
import { commentsApi, moderationApi, type ModerationComment, type PublicComment } from '../src/data/article-comments.ts';

const origin = 'https://example.test';
const article = 'healing-as-coming-home';
const secret = 'ab'.repeat(32);
const inbox = 'moderator@example.test';
const submitFields = () => ({
  article, language: 'vi', requestId: crypto.randomUUID(), turnstileToken: 'test-widget-token',
  name: 'An & Trúc', body: 'Chia sẻ về <một khoảng dừng>\ntrong ngày.', consent: true, website: '',
});

function setup(t: TestContext) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_article_comments.sql', import.meta.url), 'utf8'));
  t.after(() => sqlite.close());
  const db: CommentsDatabase = {
    prepare(query) {
      const sql = sqlite.prepare(query);
      function statement(...bindings: (string | number | null)[]): ReturnType<CommentsDatabase['prepare']> {
        return {
          bind: statement,
          async first<T>() { return (sql.get(...bindings) as T | undefined) ?? null; },
          async all<T>() { return { results: sql.all(...bindings) as T[] }; },
          async run() { return sql.run(...bindings); },
        };
      }
      return statement();
    },
  };
  const env = {
    ASSETS: { async fetch() { return new Response('asset'); } }, COMMENTS_DB: db,
    COMMENT_ADMIN_EMAIL: inbox, COMMENT_MODERATION_SECRET: secret,
    CONTACT_TO_EMAIL: 'contact@example.test', CONTACT_FROM_EMAIL: 'Site <site@example.test>',
    RESEND_API_KEY: 'test-email-key', TURNSTILE_SECRET_KEY: 'test-turnstile-key', TURNSTILE_SITE_KEY: 'public-widget-key',
  };
  const tasks: Promise<unknown>[] = [];
  const context = { waitUntil(task: Promise<unknown>) { tasks.push(task); } };
  const post = (path: string, body: object, from = origin) => worker.fetch(new Request(origin + path, {
    method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }), env, context);
  const list = async (lang = 'vi', slug = article, before?: number) => {
    const suffix = before === undefined ? '' : `&before=${before}`;
    const response = await worker.fetch(new Request(`${origin}${commentsApi}?article=${slug}&lang=${lang}${suffix}`), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return response.json() as Promise<{ comments: PublicComment[]; before: number | null; siteKey: string | null }>;
  };
  return { sqlite, env, tasks, post, list };
}

test('article comments wait for moderation and email provides three private actions', async t => {
  const { sqlite, env, tasks, post, list } = setup(t);
  const sent: { content: { to: string[]; text: string; html: string }; key: string | null }[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    if (new URL(url).hostname === 'challenges.cloudflare.com') {
      assert.equal((options.body as URLSearchParams).get('response'), 'test-widget-token');
      return Response.json({ success: true, hostname: 'example.test', action: 'article_comment' });
    }
    assert.equal(url, 'https://api.resend.com/emails');
    sent.push({ content: JSON.parse(String(options.body)), key: new Headers(options.headers).get('idempotency-key') });
    return Response.json({ id: 'email-test-id' });
  });
  const fields = submitFields();
  assert.equal((await post(commentsApi, fields)).status, 202);
  assert.deepEqual((await list()).comments, []);
  assert.equal((await post(commentsApi, fields)).status, 202, 'retry with the same ID');
  await Promise.all(tasks);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].key, `article-comment/${fields.requestId}`);
  assert.deepEqual(sent[0].content.to, [inbox]);
  assert.match(sent[0].content.html, /An &amp; Trúc[\s\S]*&lt;một khoảng dừng&gt;<br>/u);
  assert.doesNotMatch(sent[0].content.html, /<một khoảng dừng>/u);
  const emailLinks = ['Duyệt', 'Bình luận', 'Xóa'].map(label => {
    const target = sent[0].content.text.split('\n').find(line => line.startsWith(label + ': '))!.slice(label.length + 2);
    const url = new URL(target);
    assert.equal(url.origin, 'https://huongthiennature.com');
    assert.equal(url.pathname, '/quan-ly-binh-luan/');
    assert.equal(url.search, '');
    return new URLSearchParams(url.hash.slice(1));
  });
  assert.deepEqual(emailLinks.map(link => link.get('action')), ['approve', 'reply', 'delete']);
  const token = emailLinks[0].get('token');
  const id = fields.requestId;
  const moderate = (action: string, extra = {}) => post(moderationApi, { id, token, action, ...extra });
  assert.equal((await worker.fetch(new Request(origin + moderationApi), env)).status, 405);
  assert.equal((await moderate('view', { token: '0'.repeat(64) })).status, 403);
  assert.equal((await moderate('view', { id: crypto.randomUUID() })).status, 403, 'token belongs to one comment');
  assert.equal((await post(moderationApi, { id, token, action: 'delete' }, 'https://other.test')).status, 403);
  const viewed = await moderate('view');
  assert.equal(viewed.headers.get('referrer-policy'), 'no-referrer');
  assert.equal((await viewed.json()).comment.status, 'pending');
  assert.deepEqual((await list()).comments, []);

  assert.equal((await moderate('approve')).status, 200);
  assert.equal((await moderate('approve')).status, 200);
  const approved = (await list()).comments[0];
  assert.deepEqual(Object.keys(approved).sort(), ['body', 'createdAt', 'name', 'reply']);
  assert.equal(approved.body, fields.body);
  assert.deepEqual((await list('en')).comments, []);
  assert.deepEqual((await list('vi', 'listening-to-nature')).comments, []);
  assert.equal((await moderate('reply', { reply: 'Cảm ơn bạn đã chia sẻ.' })).status, 200);
  assert.equal((await moderate('reply', { reply: 'Không ghi đè phản hồi cũ.' })).status, 200);
  assert.equal((await list()).comments[0].reply?.body, 'Cảm ơn bạn đã chia sẻ.');
  assert.equal((await moderate('delete')).status, 200);
  assert.equal((await moderate('delete')).status, 200);
  assert.equal((await moderate('approve')).status, 200);
  assert.deepEqual((await list()).comments, []);
  const deleted = (await (await moderate('view')).json()).comment as ModerationComment;
  assert.deepEqual([deleted.status, deleted.name, deleted.body, deleted.reply], ['deleted', '', '', null]);
  assert.equal(sqlite.prepare('SELECT COUNT(*) count FROM article_comments').get()?.count, 1);
});

test('verification rejects wrong action and the queue retries a failed send without duplicating the comment', async t => {
  const { sqlite, env, tasks, post, list } = setup(t);
  let verifiedAction = 'contact';
  let fail = true;
  const keys: (string | null)[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    if (new URL(url).hostname === 'challenges.cloudflare.com') {
      return Response.json({ success: true, hostname: 'example.test', action: verifiedAction });
    }
    keys.push(new Headers(options.headers).get('idempotency-key'));
    return fail ? new Response('temporary failure', { status: 503 }) : Response.json({ id: 'retry-receipt' });
  });
  const fields = submitFields();
  assert.equal((await post(commentsApi, { ...fields, website: 'filled' })).status, 422);
  assert.equal((await post(commentsApi, fields)).status, 400);
  assert.equal(sqlite.prepare('SELECT COUNT(*) count FROM article_comments').get()?.count, 0);
  verifiedAction = 'article_comment';
  assert.equal((await post(commentsApi, fields)).status, 202);
  await Promise.all(tasks);
  assert.deepEqual((await list()).comments, []);
  const queued = sqlite.prepare('SELECT notification_due_at FROM article_comments WHERE id = ?').get(fields.requestId);
  assert(Number(queued?.notification_due_at) > Date.now());
  sqlite.prepare('UPDATE article_comments SET notification_due_at = 1 WHERE id = ?').run(fields.requestId);
  fail = false;
  await Promise.all([worker.scheduled({}, env), worker.scheduled({}, env)]);
  assert.deepEqual(keys, Array(2).fill(`article-comment/${fields.requestId}`));
  const delivered = sqlite.prepare('SELECT notification_email_id FROM article_comments WHERE id = ?').get(fields.requestId);
  assert.equal(delivered?.notification_email_id, 'retry-receipt');
  const token = await signModerationToken(fields.requestId, secret);
  await post(moderationApi, { action: 'reply', id: fields.requestId, token, reply: 'Phản hồi đồng thời duyệt.' });
  assert.equal((await list()).comments[0].reply?.body, 'Phản hồi đồng thời duyệt.');
});

test('approved lists paginate while hiding the submission form if no separate admin inbox is set', async t => {
  const { sqlite, env, list } = setup(t);
  const insert = sqlite.prepare(`INSERT INTO article_comments
    (id, article_slug, language, author_name, body, status, created_at) VALUES (?, ?, 'vi', 'An', ?, 'approved', 1)`);
  for (let i = 1; i <= 14; i++) insert.run(crypto.randomUUID(), article, String(i));
  const first = await list();
  assert.deepEqual(first.comments.map(item => item.body), Array.from({ length: 12 }, (_, i) => String(14 - i)));
  assert.equal(first.before, 3);
  const rest = await list('vi', article, first.before!);
  assert.deepEqual(rest.comments.map(item => item.body), ['2', '1']);
  assert.equal(rest.before, null);
  const response = await worker.fetch(new Request(`${origin}${commentsApi}?article=${article}&lang=vi`), { ...env, COMMENT_ADMIN_EMAIL: undefined });
  const result = await response.json();
  assert.equal(result.siteKey, null);
  assert.equal(result.comments.length, 12);
});
