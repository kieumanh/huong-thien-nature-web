import type { APIRoute } from 'astro';
import { journeyPageKeys, journeyPath } from '../data/journey-pages';
import { coursePath, courses } from '../data/courses';
import { releasesPath } from '../data/releases';
import { contactPath } from '../data/contact-channels';
import { articles, articlePath, journalPath } from '../data/articles';
import { bookPath, booksPath, journalBooks } from '../data/journal-books';
import { products, productPath, shopPath } from '../data/products';
import { shopThemes, themePath } from '../data/shop-themes';

export const GET: APIRoute = () => {
  const base = 'https://huongthiennature.com';
  const paths = [
    { vi: '/vi/', en: '/en/' },
    ...journeyPageKeys.map(page => ({ vi: journeyPath('vi', page), en: journeyPath('en', page) })),
    { vi: contactPath('vi'), en: contactPath('en') },
    ...courses.map(course => ({ vi: coursePath('vi', course), en: coursePath('en', course) })),
    { vi: releasesPath('vi'), en: releasesPath('en') },
    { vi: journalPath('vi'), en: journalPath('en') },
    { vi: booksPath('vi'), en: booksPath('en') },
    ...journalBooks.map(book => ({ vi: bookPath('vi', book), en: bookPath('en', book) })),
    { vi: shopPath('vi'), en: shopPath('en') },
    ...shopThemes.map(theme => ({ vi: themePath('vi', theme), en: themePath('en', theme) })),
    ...products.map(product => ({ vi: productPath('vi', product.slug), en: productPath('en', product.slug) })),
    ...articles.map(article => ({
      vi: articlePath('vi', article.slug), en: articlePath('en', article.slug),
    })),
  ];
  const entries = paths.flatMap(pair => [pair.vi, pair.en].map(path =>
    `<url><loc>${base}${path}</loc><xhtml:link rel="alternate" hreflang="vi" href="${base}${pair.vi}"/><xhtml:link rel="alternate" hreflang="en" href="${base}${pair.en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${base}${pair.vi}"/></url>`
  ));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
