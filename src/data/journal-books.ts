import { articles, articlePath, journalPath, type Article } from './articles.ts';
import type { Language } from './site.ts';

type Localized = Record<Language, string>;
type Draft = { title: Localized };
export interface JournalBook {
  id: string;
  enSlug: string;
  title: Localized;
  description: Localized;
  coverAlt: Localized;
  chapters: readonly (string | Draft)[];
}

const planned = (vi: string, en: string): Draft => ({ title: { vi, en } });

// Replace a planned chapter with its article slug once the article is published.
export const journalBooks: readonly JournalBook[] = [
  {
    id: 'bat-dau-tu-mot-hoi-tho',
    enSlug: 'starting-with-a-breath',
    title: { vi: 'Bắt đầu từ một hơi thở', en: 'Starting with a Breath' },
    description: {
      vi: 'Từ buổi ngồi đầu tiên đến một nhịp thực tập vừa sức, với hơi thở và cơ thể làm điểm tựa.',
      en: 'From your first sit to a practice you can sustain, with breath and body as your starting points.',
    },
    coverAlt: {
      vi: 'Một giọt nước làm mặt nước trong bát gốm gợn sóng dưới tán lá.',
      en: 'A falling drop sends ripples across a ceramic bowl beneath a canopy of leaves.',
    },
    chapters: [
      'what-is-meditation', 'meditation-for-beginners', 'start-meditating-at-home', 'meditation-posture',
      'breath-meditation', 'natural-breathing', 'body-mindfulness', 'wandering-mind', 'when-meditation-is-difficult',
      planned('Từ ngồi yên đến thiền hành', 'From Sitting to Walking Meditation'),
      'meditation-habit',
      planned('Ghi chép sau một tuần thực tập', 'Notes After a Week of Practice'),
    ],
  },
  {
    id: 'tro-ve-lam-ban-voi-minh',
    enSlug: 'coming-home-to-yourself',
    title: { vi: 'Trở về làm bạn với mình', en: 'Coming Home to Yourself' },
    description: {
      vi: 'Những bài đọc để nhận ra cảm xúc, ở lại với điều khó và chăm sóc mình qua những ngày mất mát.',
      en: 'Reflections on recognizing emotions, staying with difficulty and caring for yourself through loss.',
    },
    coverAlt: {
      vi: 'Ánh đèn ấm trong một ngôi nhà gỗ trên sườn đồi phủ sương hồng tím.',
      en: 'Warm light glows from a wooden house on a hillside in rose and purple mist.',
    },
    chapters: [
      'healing-as-coming-home',
      planned('Gọi tên điều đang xảy ra bên trong', 'Naming What Is Happening Inside'),
      'staying-with-strong-emotions', 'walking-through-loss',
      planned('Tìm điểm tựa trong những ngày lòng nặng', 'Finding Support on Heavy-Hearted Days'),
    ],
  },
  {
    id: 'thuong-minh-thuong-nguoi',
    enSlug: 'kindness-for-self-and-others',
    title: { vi: 'Thương mình, thương người', en: 'Kindness for Self and Others' },
    description: {
      vi: 'Thực tập tâm từ, giữ ranh giới dịu dàng và học cách lắng nghe trong những mối quan hệ.',
      en: 'Practising loving-kindness, setting gentle boundaries and learning to listen in relationships.',
    },
    coverAlt: {
      vi: 'Hai lá sen trên mặt hồ tĩnh cùng một nụ sen hồng.',
      en: 'Two lotus leaves and a pink lotus bud rest on a still pond.',
    },
    chapters: [
      'loving-kindness-meditation', 'gentle-boundaries',
      planned('Lắng nghe khi hai người bất đồng', 'Listening When We Disagree'),
      planned('Nói điều mình cần với sự tử tế', 'Speaking Kindly About What We Need'),
    ],
  },
  {
    id: 'tinh-thuc-trong-ngay-thuong',
    enSlug: 'mindfulness-in-ordinary-days',
    title: { vi: 'Tỉnh thức trong ngày thường', en: 'Mindfulness in Ordinary Days' },
    description: {
      vi: 'Mang sự chú tâm từ chỗ ngồi thiền vào việc nhỏ trong ngày và nhận ra những niềm vui thường bị bỏ qua.',
      en: 'Bring attention from the meditation cushion into everyday tasks and notice the small joys we tend to miss.',
    },
    coverAlt: {
      vi: 'Nắng chiều qua khung cửa gỗ chiếu lên tách gốm và một nhánh lá.',
      en: 'Afternoon light falls across a clay cup and a branch beside a wooden window.',
    },
    chapters: [
      'everyday-mindfulness', 'returning-attention',
      planned('Có mặt khi ăn và làm việc nhà', 'Being Present at Meals and During Chores'),
      'small-joys-gratitude', 'seven-layers',
      planned('Một khoảng dừng trước khi mở điện thoại', 'A Pause Before Picking Up Your Phone'),
    ],
  },
  {
    id: 'lang-nghe-dat-troi',
    enSlug: 'listening-to-land-and-sky',
    title: { vi: 'Lắng nghe đất trời', en: 'Listening to Land and Sky' },
    description: {
      vi: 'Quan sát nơi mình đứng, bàn tay đang làm vườn và những đổi thay của đất trời qua ngày tháng.',
      en: 'Notice the place you stand, the work of your hands in the garden and the changing rhythms of land and sky.',
    },
    coverAlt: {
      vi: 'Lối đất đỏ xuyên qua khu vườn nhiều tầng dưới vầng trăng lưỡi liềm.',
      en: 'A red-earth path winds through a layered forest garden beneath a crescent moon.',
    },
    chapters: [
      'listening-to-nature', 'mindful-gardening',
      planned('Quan sát nắng, gió và nước trong vườn', 'Observing Sun, Wind and Water in the Garden'),
      'sun-moon-rhythms',
      planned('Ghi lại một mùa trong khu vườn', 'Keeping a Journal Through a Season in the Garden'),
    ],
  },
];

export type JournalChapter =
  | { kind: 'published'; number: number; title: string; article: Article; href: string }
  | { kind: 'planned'; number: number; title: string };

const bySlug = new Map(articles.map(article => [article.slug, article]));
export const booksPath = (lang: Language) => journalPath(lang) + (lang === 'vi' ? 'thu-vien/' : 'library/');
export const bookSlug = (lang: Language, book: JournalBook) => lang === 'vi' ? book.id : book.enSlug;
export const bookPath = (lang: Language, book: JournalBook) => booksPath(lang) + bookSlug(lang, book) + '/';
export const bookCover = (book: JournalBook) => '/media/journal-books/' + book.id + '.webp';
export const bookCoverSize = { width: 512, height: 640 } as const;
export const bookChapterPath = (lang: Language, book: JournalBook, slug: string) => articlePath(lang, slug) + '?book=' + book.id;
export const bookForArticle = (slug: string) => journalBooks.find(book => book.chapters.includes(slug));

export function chaptersFor(book: JournalBook, lang: Language): JournalChapter[] {
  return book.chapters.map((chapter, index) => {
    const number = index + 1;
    if (typeof chapter !== 'string') return { kind: 'planned', number, title: chapter.title[lang] };
    const article = bySlug.get(chapter);
    if (!article) throw new Error('Unknown journal chapter: ' + chapter);
    return { kind: 'published', number, title: article.translations[lang].title, article, href: bookChapterPath(lang, book, chapter) };
  });
}

export function isPublishedChapter(chapter: JournalChapter): chapter is Extract<JournalChapter, { kind: 'published' }> {
  return chapter.kind === 'published';
}

export function bookViewData(book: JournalBook, lang: Language, chapters: JournalChapter[]) {
  return {
    'data-book-view': book.id,
    'data-book-language': lang,
    'data-book-order': JSON.stringify(chapters.filter(isPublishedChapter).map(chapter => [chapter.article.slug, chapter.href])),
  };
}
