import { coursePath } from './courses.ts';
import { journeyPath } from './journey-pages.ts';
import type { Language } from './site.ts';

export function bookClosingStep(bookId: string, lang: Language) {
  const practice = journeyPath(lang, 'practice') + '#practice';
  const steps: Record<string, { href: string; vi: [string, string]; en: [string, string] }> = {
    'bat-dau-tu-mot-hoi-tho': {
      href: practice,
      vi: ['Thử một phút thực hành', 'Chọn một phút trong ngày để trở lại với hơi thở theo nhịp của mình.'],
      en: ['Try a one-minute practice', 'Set aside one minute to return to the breath at your own pace.'],
    },
    'tro-ve-lam-ban-voi-minh': {
      href: coursePath(lang) + '#session',
      vi: ['Xem buổi trò chuyện 1:1', 'Nếu muốn có người cùng nhìn lại câu hỏi của mình, bạn có thể xem một buổi với Hương Thiền diễn ra thế nào.'],
      en: ['Explore a one-to-one session', 'If you would like company as you reflect on a question, see how a session with Hương Thiền works.'],
    },
    'thuong-minh-thuong-nguoi': {
      href: practice,
      vi: ['Dành một phút trước cuộc trò chuyện', 'Thử một nhịp dừng trước khi mở lời trong cuộc trò chuyện tiếp theo.'],
      en: ['Take a moment before a conversation', 'Try pausing briefly before you speak in your next conversation.'],
    },
    'tinh-thuc-trong-ngay-thuong': {
      href: practice,
      vi: ['Chọn một phút có mặt mỗi ngày', 'Gắn bài tập ngắn với một việc quen thuộc như mở cửa hay pha trà.'],
      en: ['Find a minute to be present each day', 'Pair the short practice with an everyday action, such as opening the door or making tea.'],
    },
    'lang-nghe-dat-troi': {
      href: journeyPath(lang, 'ecosystem'),
      vi: ['Khám phá vườn trong hệ sinh thái', 'Tìm hiểu các nông trại đồng hành và cách thực hành sống thuận tự nhiên được đưa vào đời sống.'],
      en: ['Explore the gardens in the ecosystem', 'Meet the farming partners and see how living with nature takes shape in daily life.'],
    },
  };
  const step = steps[bookId];
  if (!step) return null;
  const [label, description] = step[lang];
  return { href: step.href, label, description };
}

export const booksCopy = {
  vi: {
    views: 'Cách xem Tản văn', journal: 'Tản văn', library: 'Thư viện sách',
    description: 'Những bài Tản văn được xếp thành sách chuyên đề. Chọn một cuốn, mở mục lục và đọc theo nhịp của mình.',
    contents: 'Mục lục', chapter: 'Chương', published: 'chương đã đăng', planned: 'chương sắp viết',
    start: 'Bắt đầu đọc', resume: 'Đọc tiếp', reread: 'Đọc lại từ đầu', progress: 'Tiến trình đọc',
    read: 'Đã đọc', reading: 'Đang đọc', unread: 'Chưa đọc', inWriting: 'Sắp viết',
    mark: 'Đánh dấu đã đọc', unmark: 'Bỏ đánh dấu', notMarked: 'Chưa đánh dấu', chaptersRead: 'chương đã đọc',
    saved: 'Đã đánh dấu chương này là đã đọc.', unmarked: 'Đã bỏ đánh dấu chương này.',
    storageError: 'Trình duyệt hiện không lưu được tiến trình.',
    position: 'Tiến trình và chỗ đọc được lưu trên trình duyệt này.',
    previous: 'Chương trước', next: 'Chương tiếp', backToBook: 'Về mục lục sách',
    openInBook: 'Đọc bài này theo sách', viewInJournal: 'Xem dạng Tản văn', chapterNavigation: 'Điều hướng chương', chapterTime: 'phút đọc',
    scriptRequired: 'Bật JavaScript để lưu tiến trình đọc.',
  },
  en: {
    views: 'Journal views', journal: 'Journal', library: 'Book library',
    description: 'Read our journal pieces as themed books. Choose a book, browse the contents and read at your own pace.',
    contents: 'Contents', chapter: 'Chapter', published: 'published chapters', planned: 'planned chapters',
    start: 'Start reading', resume: 'Continue reading', reread: 'Read again from the start', progress: 'Reading progress',
    read: 'Read', reading: 'Reading', unread: 'Unread', inWriting: 'Planned',
    mark: 'Mark as read', unmark: 'Undo read mark', notMarked: 'Not marked', chaptersRead: 'chapters read',
    saved: 'This chapter is marked as read.', unmarked: 'This chapter is marked as unread.',
    storageError: 'Progress could not be saved in this browser.',
    position: 'Your progress and reading position are saved in this browser.',
    previous: 'Previous chapter', next: 'Next chapter', backToBook: 'Back to book contents',
    openInBook: 'Read this piece in the book', viewInJournal: 'View as a journal article', chapterNavigation: 'Chapter navigation', chapterTime: 'min read',
    scriptRequired: 'Enable JavaScript to save reading progress.',
  },
} as const;
