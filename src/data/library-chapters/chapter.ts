import type { Article, ArticleTranslation } from '../articles.ts';
import type { JournalTopic } from '../journal-topics.ts';
import { chapterPhotos } from './photos.ts';

type Text = Omit<ArticleTranslation, 'imageAlt'>;
type ChapterDraft = {
  slug: string;
  viSlug: string;
  photo: keyof typeof chapterPhotos;
  topic: JournalTopic;
  figures: { ref: string; after: number }[];
  related: string[];
  sources?: Article['sources'];
  vi: Text;
  en: Text;
};

function minutes(text: Text, wordsPerMinute: number) {
  const words = [text.introduction, ...text.sections.flatMap(section => section.paragraphs), ...text.practice.steps]
    .join(' ').trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}

export function libraryChapter(draft: ChapterDraft) {
  const { slug, viSlug, photo, topic, figures, related, sources, vi, en } = draft;
  const article: Article = {
    slug,
    viSlug,
    image: '/media/pixabay-' + photo + '.webp',
    publishedAt: '2026-12-02',
    minutesVi: minutes(vi, 180),
    minutes: minutes(en, 200),
    translations: {
      vi: { ...vi, imageAlt: chapterPhotos[photo].alt.vi },
      en: { ...en, imageAlt: chapterPhotos[photo].alt.en },
    },
    relatedSlugs: related,
    ...(sources && {
      sources,
      sourcesNote: {
        vi: 'Tài liệu tham khảo cho các gợi ý trong chương. Các tình huống minh họa được biên soạn cho Thư viện Hương Thiền Nature.',
        en: 'References for this chapter. The illustrative scenarios were written for the Hương Thiền Nature library.',
      },
    }),
  };
  return { article, topic, figures };
}
