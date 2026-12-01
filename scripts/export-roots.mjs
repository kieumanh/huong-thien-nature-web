import { mkdir, writeFile } from 'node:fs/promises';
import { articles, articlePath } from '../src/data/articles.ts';
import packageInfo from '../package.json' with { type: 'json' };
const { version } = packageInfo;

const directory = new URL('../public/content/', import.meta.url);
await mkdir(directory, { recursive: true });
const entries = articles.filter(article => article.phase === 'roots').map((article, index) => ({
  ...article,
  publicationOrder: index + 1,
  paths: { vi: articlePath('vi', article.slug), en: articlePath('en', article.slug) },
}));
await writeFile(new URL('roots-articles.json', directory), JSON.stringify({ version, collection: 'Roots', entries }, null, 2) + '\n');
console.log(`Roots export: ${entries.length} bilingual entries.`);

const { default: sharp } = await import('sharp');
const coverDirectory = new URL('../public/media/journal-books/', import.meta.url);
const coverSheet = new URL('./journal-book-art.png', import.meta.url);
const coverIds = ["bat-dau-tu-mot-hoi-tho","tro-ve-lam-ban-voi-minh","thuong-minh-thuong-nguoi","tinh-thuc-trong-ngay-thuong","lang-nghe-dat-troi"];
await mkdir(coverDirectory, { recursive: true });
for (const [index, id] of coverIds.entries()) {
  const image = await sharp(coverSheet.pathname).extract({
    left: (index % 3) * 512 + 52, top: Math.floor(index / 3) * 512 + 1, width: 408, height: 510,
  }).webp({ quality: 83, effort: 5 }).toBuffer();
  await writeFile(new URL(id + '.webp', coverDirectory), image);
  const encoded = image.toString('base64');
  for (let start = 0; start < encoded.length; start += 6000) {
    console.log('BOOK_COVER_WEBP|' + id + '|' + start + '|' + encoded.length + '|' + encoded.slice(start, start + 6000));
  }
}
