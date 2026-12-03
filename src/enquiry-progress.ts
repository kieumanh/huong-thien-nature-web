import { json, readBody, validRequestId } from '../functions/_lib/contact.ts';
import type { CommentsDatabase } from './comments/storage.ts';
import { enquiryChannels, enquiryConfirmPage, isEnquiryOffer, type EnquiryChannel, type EnquiryOffer } from './data/enquiry-progress.ts';
import { signAction, verifyAction } from './signed-action.ts';

export type EnquiryProgress = { db?: CommentsDatabase; secret?: string | null };
type Limiter = { limit(options: { key: string }): Promise<{ success: boolean }> };
const confirmationScope = 'contact-enquiry';
const confirmationAge = 90 * 24 * 60 * 60 * 1000;

function sameOriginPost(request: Request) {
  return request.method === 'POST' && request.headers.get('origin') === new URL(request.url).origin &&
    request.headers.get('sec-fetch-site') !== 'cross-site' &&
    request.headers.get('content-type')?.split(';')[0].trim() === 'application/json';
}

function record(db: CommentsDatabase, id: string, step: 'view' | 'channel' | 'accepted', offer: EnquiryOffer, channel: EnquiryChannel | null) {
  return db.prepare('INSERT OR IGNORE INTO enquiry_events (id, step, offer, channel, occurred_at) VALUES (?, ?, ?, ?, ?)')
    .bind(id, step, offer, channel, Date.now()).run();
}

export function recordAccepted(db: CommentsDatabase, id: string, offer: EnquiryOffer) {
  return record(db, id.toLowerCase(), 'accepted', offer, 'form');
}

export async function confirmationLink(url: URL, id: string, lang: 'vi' | 'en', secret: string) {
  const normalized = id.toLowerCase();
  const link = new URL(enquiryConfirmPage, url.origin);
  link.hash = new URLSearchParams({ id: normalized, token: await signAction(confirmationScope, normalized, secret), lang }).toString();
  return link.href;
}

export async function trackEnquiry(request: Request, db?: CommentsDatabase, limiter?: Limiter) {
  if (!sameOriginPost(request)) return json({ ok: false }, 403);
  try {
    const data = await readBody(request, 512) as { step?: unknown; offer?: unknown; channel?: unknown } | null;
    if (!isEnquiryOffer(data?.offer) || (data.step !== 'view' && data.step !== 'channel')) return json({ ok: false }, 422);
    const channel = enquiryChannels.find(value => value === data.channel) ?? null;
    if (data.step === 'channel' && !channel) return json({ ok: false }, 422);
    if (db && (!limiter || (await limiter.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' })).success)) {
      await record(db, crypto.randomUUID(), data.step, data.offer, data.step === 'channel' ? channel : null);
    }
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return json({ ok: false }, 503);
  }
}

export async function confirmEnquiry(request: Request, { db, secret }: EnquiryProgress) {
  if (!sameOriginPost(request) || !db || !secret) return json({ ok: false }, 403);
  try {
    const data = await readBody(request, 512) as { id?: unknown; token?: unknown } | null;
    if (typeof data?.id !== 'string' || !validRequestId(data.id) || typeof data.token !== 'string') return json({ ok: false }, 422);
    const id = data.id.toLowerCase();
    if (!await verifyAction(confirmationScope, id, data.token, secret)) return json({ ok: false }, 403);
    const now = Date.now();
    await db.prepare(`INSERT OR IGNORE INTO enquiry_events (id, step, offer, channel, occurred_at)
      SELECT ?, 'confirmed', offer, channel, ? FROM enquiry_events
      WHERE id = ? AND step = 'accepted' AND occurred_at >= ?`)
      .bind('confirmed:' + id, now, id, now - confirmationAge).run();
    const saved = await db.prepare('SELECT id FROM enquiry_events WHERE id = ?').bind('confirmed:' + id).first();
    return saved ? json({ ok: true }) : json({ ok: false }, 404);
  } catch {
    return json({ ok: false }, 503);
  }
}
