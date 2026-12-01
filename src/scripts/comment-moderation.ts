import { isModerationAction, moderationApi, type ModerationAction, type ModerationComment } from '../data/article-comments';

const actions = {
  approve: { label: 'Xác nhận duyệt', success: 'Bình luận đã hiển thị dưới bài viết.' },
  reply: { label: 'Đăng phản hồi', success: 'Phản hồi đã hiển thị cùng bình luận dưới bài viết.' },
  delete: { label: 'Xác nhận xóa', success: 'Đã xóa bình luận này.' },
};

const panel = document.querySelector<HTMLElement>('[data-comment-moderation]');
if (panel) {
  window.addEventListener('hashchange', () => location.reload());
  const fragment = new URLSearchParams(location.hash.slice(1));
  const action = fragment.get('action');
  const id = fragment.get('id');
  const token = fragment.get('token');
  if (isModerationAction(action) && id && token) setup(panel, action, id, token);
  else panel.querySelector('[data-moderation-result]')!.textContent = 'Mở một trong ba nút từ email thông báo để xử lý bình luận.';
}

function setup(panel: HTMLElement, action: ModerationAction, id: string, token: string) {
  const article = panel.querySelector<HTMLAnchorElement>('[data-moderation-article]')!;
  const preview = panel.querySelector<HTMLElement>('[data-moderation-preview]')!;
  const name = panel.querySelector<HTMLElement>('[data-moderation-name]')!;
  const body = panel.querySelector<HTMLElement>('[data-moderation-body]')!;
  const saved = panel.querySelector<HTMLElement>('[data-moderation-saved]')!;
  const savedBody = panel.querySelector<HTMLElement>('[data-moderation-saved-body]')!;
  const form = panel.querySelector<HTMLFormElement>('[data-moderation-form]')!;
  const note = panel.querySelector<HTMLElement>('[data-moderation-note]')!;
  const reply = panel.querySelector<HTMLTextAreaElement>('[data-moderation-reply]')!;
  const replyLabel = panel.querySelector<HTMLElement>('[data-moderation-reply-label]')!;
  const submit = panel.querySelector<HTMLButtonElement>('[data-moderation-submit]')!;
  const result = panel.querySelector<HTMLElement>('[data-moderation-result]')!;
  const retry = panel.querySelector<HTMLButtonElement>('[data-moderation-retry]')!;
  let busy = false;

  function show(message: string, kind = 'info') {
    result.textContent = message;
    result.dataset.kind = kind;
  }

  function render(comment: ModerationComment) {
    article.hidden = !comment.articlePath;
    if (comment.articlePath) {
      article.href = `${comment.articlePath}#comments`;
      article.textContent = comment.articleTitle;
    }
    preview.hidden = comment.status === 'deleted';
    name.textContent = comment.name;
    body.textContent = comment.body;
    saved.hidden = !comment.reply;
    savedBody.textContent = comment.reply?.body ?? '';

    const completed = action === 'approve' ? comment.status === 'approved' : action === 'reply' && Boolean(comment.reply);
    form.hidden = comment.status === 'deleted' || completed;
    if (comment.status === 'deleted') { show(actions.delete.success, 'success'); return; }
    if (completed) { show(actions[action].success, 'success'); return; }
    note.textContent = action === 'delete' ? 'Bình luận và phản hồi đi kèm sẽ được xóa.'
      : action === 'approve' ? 'Sau khi duyệt, bình luận sẽ hiển thị công khai dưới bài viết.'
      : comment.status === 'pending' ? 'Bình luận và phản hồi sẽ được đăng cùng nhau.' : 'Phản hồi sẽ hiển thị ngay bên dưới bình luận.';
    show('');
  }

  async function request(mode: 'view' | ModerationAction) {
    if (busy) return;
    busy = true;
    submit.disabled = true;
    retry.hidden = true;
    show(mode === 'view' ? 'Đang tải bình luận…' : 'Đang cập nhật…');
    try {
      const response = await fetch(moderationApi, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: mode, id, token, ...(mode === 'reply' ? { reply: reply.value } : {}) }),
        signal: AbortSignal.timeout(10_000),
      });
      const data = await response.json() as { comment?: ModerationComment; code?: string };
      if (response.ok && data.comment) render(data.comment);
      else if (data.code === 'invalid_link') {
        form.hidden = true;
        preview.hidden = true;
        show('Liên kết quản lý này không còn hợp lệ. Bạn có thể mở lại từ email thông báo.', 'error');
      } else if (data.code === 'invalid_data' && mode === 'reply') {
        show('Bạn vui lòng kiểm tra nội dung phản hồi.', 'error');
      } else throw new Error('Moderation unavailable');
    } catch {
      show(mode === 'view' ? 'Chưa tải được bình luận. Bạn có thể thử lại.' : 'Chưa xác nhận được thao tác. Bạn có thể thử lại.', 'error');
      retry.hidden = mode !== 'view';
    } finally {
      busy = false;
      submit.disabled = false;
    }
  }

  submit.textContent = actions[action].label;
  submit.classList.toggle('comment-moderation__delete', action === 'delete');
  reply.hidden = replyLabel.hidden = reply.disabled = action !== 'reply';
  reply.required = action === 'reply';
  retry.addEventListener('click', () => void request('view'));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.reportValidity()) void request(action);
  });
  void request('view');
}
