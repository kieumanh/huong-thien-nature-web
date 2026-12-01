import { commentsApi, commentsTurnstileAction, type PublicComment } from '../data/article-comments';
import { commentsCopy } from '../data/article-comments-copy';
import { loadTurnstile } from './turnstile';

const panel = document.querySelector<HTMLElement>('[data-article-comments]');
if (panel) setup(panel);

function setup(panel: HTMLElement) {
  const article = panel.dataset.article!;
  const language = panel.dataset.language === 'en' ? 'en' : 'vi';
  const t = commentsCopy[language];
  const compose = panel.querySelector<HTMLDetailsElement>('[data-comment-compose]')!;
  const form = panel.querySelector<HTMLFormElement>('[data-comment-form]')!;
  const fields = form.querySelector<HTMLFieldSetElement>('fieldset')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const verification = form.querySelector<HTMLElement>('[data-comment-verification]')!;
  const verifyRetry = form.querySelector<HTMLButtonElement>('[data-comment-verify-retry]')!;
  const result = panel.querySelector<HTMLElement>('[data-comment-result]')!;
  const unavailable = panel.querySelector<HTMLElement>('[data-comment-unavailable]')!;
  const list = panel.querySelector<HTMLUListElement>('[data-comment-list]')!;
  const listStatus = panel.querySelector<HTMLElement>('[data-comment-list-status]')!;
  const more = panel.querySelector<HTMLButtonElement>('[data-comment-more]')!;
  const reload = panel.querySelector<HTMLButtonElement>('[data-comment-reload]')!;
  const dates = new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'medium' });

  let cursor: number | null = null;
  let siteKey: string | null = null;
  let loading = false;
  let verifying = false;
  let sending = false;
  let token = '';
  let widget: string | undefined;
  let requestId = '';

  function showResult(text: string, kind = 'info') {
    result.textContent = text;
    result.dataset.kind = kind;
  }

  function renderComment(comment: PublicComment) {
    const item = document.createElement('li');
    item.className = 'article-comments__item';
    const author = document.createElement('strong');
    author.textContent = comment.name;
    author.dir = 'auto';
    const date = document.createElement('time');
    date.dateTime = new Date(comment.createdAt).toISOString();
    date.textContent = dates.format(comment.createdAt);
    const meta = document.createElement('div');
    meta.className = 'article-comments__meta';
    meta.append(author, date);
    item.append(meta, paragraph(comment.body));
    if (comment.reply) {
      const reply = document.createElement('div');
      reply.className = 'article-comments__reply';
      const label = document.createElement('strong');
      label.textContent = t.reply;
      reply.append(label, paragraph(comment.reply.body));
      item.append(reply);
    }
    return item;
  }

  async function loadComments() {
    if (loading) return;
    loading = true;
    listStatus.textContent = t.loading;
    more.disabled = true;
    reload.disabled = true;
    try {
      const query = new URLSearchParams({ article, lang: language });
      if (cursor !== null) query.set('before', String(cursor));
      const response = await fetch(`${commentsApi}?${query}`, { signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw new Error('Comments unavailable');
      const data = await response.json() as { comments: PublicComment[]; before: number | null; siteKey: string | null };
      list.append(...data.comments.map(renderComment));
      cursor = data.before;
      siteKey = data.siteKey;
      compose.hidden = !siteKey;
      unavailable.hidden = Boolean(siteKey);
      more.hidden = cursor === null;
      reload.hidden = true;
      listStatus.textContent = list.childElementCount ? '' : t.empty;
    } catch {
      listStatus.textContent = t.loadFailed;
      more.hidden = true;
      reload.hidden = false;
    } finally {
      more.disabled = false;
      reload.disabled = false;
      loading = false;
    }
  }

  function refreshSubmit() {
    submit.disabled = sending || !token;
  }

  function verificationFailed() {
    token = '';
    refreshSubmit();
    if (!sending && compose.open) {
      verifyRetry.hidden = false;
      if (result.dataset.kind !== 'error') showResult(t.verificationFailed, 'error');
    }
  }

  async function prepareVerification() {
    if (!siteKey || verifying) return;
    verifying = true;
    verifyRetry.hidden = true;
    showResult(t.verificationLoading);
    try {
      const turnstile = await loadTurnstile();
      if (widget !== undefined) turnstile.reset(widget);
      else {
        widget = turnstile.render(verification, {
          sitekey: siteKey, action: commentsTurnstileAction, theme: 'auto', language,
          size: window.matchMedia('(min-width: 480px)').matches ? 'normal' : 'compact',
          'response-field': false,
          callback: (value: string) => {
            token = value;
            verifyRetry.hidden = true;
            refreshSubmit();
            if (result.textContent === t.verificationLoading || result.textContent === t.verificationFailed) showResult('');
          },
          'expired-callback': verificationFailed,
          'error-callback': verificationFailed,
        });
      }
    } catch {
      verificationFailed();
    } finally {
      verifying = false;
    }
  }

  compose.addEventListener('toggle', () => {
    if (compose.open && !token) void prepareVerification();
  });
  verifyRetry.addEventListener('click', () => void prepareVerification());
  more.addEventListener('click', () => void loadComments());
  reload.addEventListener('click', () => void loadComments());
  form.addEventListener('input', () => { requestId = ''; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !token || !form.reportValidity()) return;
    const data = new FormData(form);
    requestId ||= crypto.randomUUID();
    const body = {
      article, language, requestId, turnstileToken: token, consent: true,
      name: data.get('name'), body: data.get('body'), website: data.get('website') ?? '',
    };
    sending = true;
    fields.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submit.textContent = t.sending;
    showResult('');
    try {
      const response = await fetch(commentsApi, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: AbortSignal.timeout(15_000),
      });
      const reply = await response.json() as { ok?: boolean; code?: string };
      if (response.ok && reply.ok) {
        form.reset();
        requestId = '';
        compose.open = false;
        compose.querySelector('summary')?.focus();
        showResult(t.sent, 'success');
      } else {
        const message = reply.code === 'verification_failed' ? t.verificationFailed
          : reply.code === 'invalid_data' ? t.invalid : reply.code === 'unavailable' ? t.unavailable : t.sendFailed;
        showResult(message, 'error');
      }
    } catch {
      showResult(t.sendFailed, 'error');
    } finally {
      sending = false;
      token = '';
      fields.disabled = false;
      form.removeAttribute('aria-busy');
      submit.textContent = t.send;
      refreshSubmit();
      if (compose.open && widget !== undefined) window.turnstile?.reset(widget);
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      void loadComments();
    }, { rootMargin: '350px' });
    observer.observe(panel);
  } else void loadComments();
}

function paragraph(text: string) {
  const element = document.createElement('p');
  element.className = 'comments-panel__message';
  element.dir = 'auto';
  element.textContent = text;
  return element;
}
