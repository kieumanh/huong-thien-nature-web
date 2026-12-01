import { articleBlocks, isArticleId } from "./studio-article.mjs";

const escape = value => String(value ?? "").replace(/[&<>"']/g,
  char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

function articleText(spans) {
  return spans.map(span => {
    const text = escape(span.text);
    if (span.link) return '<a href="' + escape(span.link) + '" target="_blank" rel="noopener noreferrer">' + text + '</a>';
    if (span.bold) return "<strong>" + text + "</strong>";
    if (span.italics) return "<em>" + text + "</em>";
    return text;
  }).join("");
}

function renderBlocks(body) {
  const parts = [];
  let list = null;
  const endList = () => {
    if (list) parts.push("</" + list + ">");
    list = null;
  };
  for (const block of articleBlocks(body)) {
    if (block.type === "list") {
      const ordered = block.bullet !== "•";
      const tag = ordered ? "ol" : "ul";
      if (tag !== list) {
        endList();
        list = tag;
        const start = Number.parseInt(block.bullet, 10);
        parts.push(ordered && start !== 1 ? '<ol start="' + start + '">' : "<" + tag + ">");
      }
      parts.push("<li>" + articleText(block.spans) + "</li>");
      continue;
    }
    endList();
    if (block.type === "image") {
      parts.push('<figure><img src="/media/' + block.id + '" alt="' + escape(block.alt) + '" loading="lazy" decoding="async"></figure>');
    } else if (block.type === "rule") {
      parts.push("<hr>");
    } else {
      const tag = { heading: "h2", subheading: "h3", quote: "blockquote", paragraph: "p" }[block.type];
      parts.push("<" + tag + ">" + articleText(block.spans) + "</" + tag + ">");
    }
  }
  endList();
  return parts.join("");
}

export function readerHtml(post, locale) {
  const english = locale === "en";
  const journal = english ? "https://huongthiennature.com/en/journal/" : "https://huongthiennature.com/vi/tan-van/";
  const journalText = english ? "Explore the journal" : "Khám phá tản văn";
  const missing = english ? "Article unavailable" : "Không tìm thấy bài viết";
  const title = post?.seo_title || post?.title || missing;
  const description = post?.seo_description || post?.excerpt || "";
  let content = "<h1>" + missing + "</h1><p>" +
    (english ? "This article is currently unavailable." : "Bài viết hiện không còn công khai.") + "</p>";

  if (post) {
    const cover = isArticleId(post.cover_id)
      ? '<img class="studio-reader-cover" src="/media/' + post.cover_id + '" alt="" decoding="async">' : "";
    content = (post.category ? '<p class="studio-reader-category">' + escape(post.category) + '</p>' : '') +
      '<h1>' + escape(post.title) + '</h1>' +
      (post.excerpt ? '<p class="studio-reader-lead">' + escape(post.excerpt) + '</p>' : '') +
      cover + '<article>' + renderBlocks(post.body) + '</article>';
  }

  return '<!doctype html><html lang="' + (english ? 'en' : 'vi') + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#100c24">' +
    '<title>' + escape(title) + ' · Zen Studio</title><meta name="description" content="' + escape(description) + '">' +
    '</head><body class="studio-reader"><header class="studio-reader-header"><div>' +
    '<a class="studio-reader-brand" href="' + journal + '">' +
    '<img class="nature-brand-icon" src="https://huongthiennature.com/media/huong-thien-logo-forest.webp" alt="" width="40" height="40">' +
    '<span>Zen Studio<small>Hương Thiền Nature</small></span></a><a href="' + journal + '">' + journalText + ' ↗</a>' +
    '</div></header><main>' + content + '</main></body></html>';
}
