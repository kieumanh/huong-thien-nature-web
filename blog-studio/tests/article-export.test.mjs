import assert from "node:assert/strict";
import test from "node:test";
import { articleBlocks, articleFilename, articleImageIds, readArticlePath } from "../src/studio-article.mjs";
import { docx, exportBundle } from "../src/studio-docx-export.mjs";
import { readerHtml } from "../src/studio-reader.mjs";

const id = "50d31e14-18a9-4cac-8b4d-c629e54f63dc";
const article = {
  id, locale: "vi", slug: "dat-song", title: "Đất sống & Hương Thiền",
  body: "## Lắng nghe\n**Đất** và *rễ*\n1. Chạm đất\n> Học từ vườn\n![Lối vườn](/media/" + id + ")\n[Trang chính](https://huongthiennature.com/vi/)",
  excerpt: "Quan sát những điều nhỏ", cover_id: id
};

test("reading and exporting share the article structure and Vietnamese content", () => {
  const blocks = articleBlocks(article.body);
  assert.deepEqual(blocks.map(block => block.type), ["heading", "paragraph", "list", "quote", "image", "paragraph"]);
  assert.deepEqual(articleImageIds(article, blocks), [id]);
  assert.equal(readArticlePath(article), "/read/vi/dat-song");
  assert.equal(articleFilename(article, "pdf"), "dat-song.pdf");
  const html = readerHtml(article, "vi");
  assert.match(html, /Đất sống &amp; Hương Thiền/);
  assert.match(html, /<h2>Lắng nghe<\/h2>/);
  assert.match(html, /<strong>Đất<\/strong> và <em>rễ<\/em>/);
  assert.match(html, /<ol><li>Chạm đất<\/li><\/ol>/);
});

test("the DOCX package includes actual Word styles, text, image and link parts", () => {
  const data = docx(article, [{ id, ext: "jpg", width: 640, height: 480, data: new Uint8Array([255, 216, 255, 217]) }]);
  assert.equal(Buffer.from(data.slice(0, 4)).toString("hex"), "504b0304");
  const contents = new TextDecoder().decode(data);
  for (const expected of [
    "word/document.xml", "word/styles.xml", "word/media/image1.jpg",
    "Đất sống &amp; Hương Thiền", '<w:hyperlink r:id="link1">', 'TargetMode="External"', 'w:outlineLvl'
  ]) assert.ok(contents.includes(expected), expected);
});

test("the archive route requires authentication and validates the article selection", async () => {
  const request = new Request("https://studio.test/api/studio/export-word?format=docx&ids=" + id);
  const denied = await exportBundle(request, {}, null);
  assert.equal(denied.status, 401);
  assert.match(denied.headers.get("Cache-Control"), /no-store/);
  const bad = await exportBundle(new Request("https://studio.test/api/studio/export-word?ids=invalid"), {}, { id });
  assert.equal(bad.status, 400);
});
