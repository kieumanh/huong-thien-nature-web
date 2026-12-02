import { breathChapters } from './breath.ts';
import { selfChapters } from './self.ts';
import { kindnessChapters } from './kindness.ts';
import { ordinaryChapters } from './ordinary.ts';
import { gardenChapters } from './garden.ts';

const chapters = [...breathChapters, ...selfChapters, ...kindnessChapters, ...ordinaryChapters, ...gardenChapters];

export const bookChapterArticles = chapters.map(item => item.article);
export const bookChapterTopics = Object.fromEntries(chapters.map(item => [item.article.slug, item.topic]));
export const bookChapterFigures = Object.fromEntries(chapters.map(item => [item.article.slug, item.figures]));
