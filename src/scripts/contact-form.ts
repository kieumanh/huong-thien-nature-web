import { contactCopy } from '../data/contact';
import { loadTurnstile } from './turnstile';

const enquiryTopics = {
  tarot: {
    vi: 'Tôi muốn đặt lịch buổi Tarot tâm lý học 1:1 (90 phút) và hỏi về hình thức gặp.',
    en: 'I would like to book the 1:1 tarot reflection session (90 minutes) and ask about the format.',
    interest: 'tarot',
  },
  'tan-so-vang': {
    vi: 'Tôi muốn đăng ký khóa Tần Số Vàng: lịch khai giảng gần nhất và hình thức học.',
    en: 'I would like to enrol in The Golden Frequency course: the next start date and format.',
    interest: 'golden-frequency',
  },
  shop: {
    vi: 'Tôi muốn hỏi về sản phẩm trong cửa hàng và tình trạng hàng.',
    en: 'I would like to ask about products in the shop and their availability.',
    interest: 'shop',
  },
} as const;

const form = document.querySelector<HTMLFormElement>('#interest-form');
if (form) void setup(form);

async function setup(form: HTMLFormElement) {
  const lang = form.dataset.language === 'en' ? 'en' : 'vi';
  const t = contactCopy[lang];
  const result = form.querySelector<HTMLElement>('#form-result')!;
  const fieldset = form.querySelector<HTMLFieldSetElement>('fieldset')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const label = button.querySelector<HTMLElement>('.send-label')!;
  const verification = form.querySelector<HTMLElement>('#contact-verification')!;
  const params = new URLSearchParams(window.location.search);
  const productSlug = params.get('product');
  // "item" carries a product name from the live shop feed; it is plain text, trimmed and length-capped.
  const itemName = (params.get('item') || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 120);
  // "topic" is an allow-list of known enquiry topics (never free text) so a shared link cannot inject content.
  // An embedded form may carry its own topic (data-topic); a ?topic= link takes precedence.
  const topic = params.get('topic') || form.dataset.topic || '';
  const prefill = Object.hasOwn(enquiryTopics, topic) ? enquiryTopics[topic as keyof typeof enquiryTopics] : undefined;
  if (prefill) {
    const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
    const interest = form.querySelector<HTMLSelectElement>('[name="interest"]');
    if (message && !message.value) {
      message.value = prefill[lang];
      message.dataset.autofill = message.value;
      if (interest) interest.value = prefill.interest;
    }
  }
  if (productSlug || itemName) {
    const entries = JSON.parse(form.dataset.products || '[]') as { slug: string; name: string }[];
    const name = entries.find(entry => entry.slug === productSlug)?.name ?? itemName;
    const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
    const interest = form.querySelector<HTMLSelectElement>('[name="interest"]');
    if (name && message && !message.value) {
      message.value = lang === 'vi' ? `Tôi muốn hỏi thêm về sản phẩm ${name}.` : `I would like to ask about ${name}.`;
      if (interest) interest.value = 'shop';
    }
  }
  let token = '';
  let widget: string | undefined;
  let sending = false;
  let requestId = '';
  let succeeded = false;
  const status = (message: string, kind: 'info' | 'success' | 'error' = 'info') => {
    result.hidden = message === t.ready;
    result.textContent = message;
    result.dataset.kind = kind;
  };
  form.setAttribute('aria-busy', 'true');
  status(t.loading);
  const refreshButton = () => { button.disabled = sending || !token; };
  const unavailable = () => {
    fieldset.disabled = false;
    button.disabled = true;
    verification.hidden = true;
    form.setAttribute('aria-busy', 'false');
    status(t.unavailable, 'error');
  };
  const resetVerification = () => {
    token = '';
    refreshButton();
    if (widget !== undefined) window.turnstile?.reset(widget);
  };
  const verificationFailed = () => {
    token = '';
    refreshButton();
    // A widget event cannot change the outcome of an email request already sent.
    if (!sending && !succeeded) status(t.verification_failed, 'error');
  };
  form.addEventListener('input', () => {
    // Retrying an unchanged submission keeps its idempotency key; editing creates a new request.
    requestId = '';
    if (succeeded) {
      succeeded = false;
      status(t.ready);
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    const fields = new FormData(form);
    if (!token) { status(t.verification_failed, 'error'); return; }
    requestId ||= crypto.randomUUID();
    const body = {
      name: fields.get('name'), email: fields.get('email'), interest: fields.get('interest'),
      message: fields.get('message'), consent: fields.get('consent') === 'on',
      website: fields.get('website') || '', language: lang, turnstileToken: token, requestId,
    };
    sending = true;
    fieldset.disabled = true;
    form.setAttribute('aria-busy', 'true');
    label.textContent = t.sending;
    refreshButton();
    status(t.sending);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: AbortSignal.timeout(25_000),
      });
      const reply = await response.json() as { ok?: boolean; code?: string };
      if (response.ok && reply.ok === true) {
        form.reset();
        requestId = '';
        succeeded = true;
        status(t.success, 'success');
      } else {
        const code = reply.code;
        const message = code === 'verification_failed' ? t.verification_failed : code === 'invalid_data' ? t.invalid_data : code === 'busy' ? t.busy : code === 'unavailable' ? t.unavailable : t.send_failed;
        status(message, 'error');
      }
    } catch {
      status(t.send_failed, 'error');
    } finally {
      sending = false;
      fieldset.disabled = false;
      form.setAttribute('aria-busy', 'false');
      label.textContent = t.send;
      resetVerification();
    }
  });

  try {
    const response = await fetch('/api/contact-config', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    const config = await response.json() as { available?: boolean; siteKey?: string };
    if (!response.ok || config.available !== true || typeof config.siteKey !== 'string' || !config.siteKey) throw new Error('unavailable');
    const turnstile = await loadTurnstile();
    fieldset.disabled = false;
    widget = turnstile.render(verification, {
      // The compact widget fits a padded form even on a 320 px screen.
      sitekey: config.siteKey, action: 'contact', theme: 'light', size: window.matchMedia('(min-width: 480px)').matches ? 'normal' : 'compact', language: lang,
      'response-field': false,
      callback: (value: string) => {
        token = value;
        refreshButton();
        if (!sending && !succeeded && result.textContent === t.verification_failed) status(t.ready);
      },
      'expired-callback': verificationFailed,
      'error-callback': verificationFailed,
    });
    status(t.ready);
    form.setAttribute('aria-busy', 'false');
  } catch {
    unavailable();
  }
}
