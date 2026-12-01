const imagePattern = /^!\[([^\]]*)\]\(\/media\/([a-f0-9-]{36})\)$/;
const inlinePattern = /\[([^\]\n]{1,240})\]\((https?:\/\/[^\s()]{1,1000})\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
const uuidPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

export const isArticleId = value => typeof value === "string" && uuidPattern.test(value);

export function articleSpans(text) {
  const spans = [];
  let offset = 0;
  for (const match of text.matchAll(inlinePattern)) {
    if (match.index > offset) spans.push({ text: text.slice(offset, match.index) });
    if (match[2]) spans.push({ text: match[1], link: match[2] });
    else if (match[3]) spans.push({ text: match[3], bold: true });
    else spans.push({ text: match[4], italics: true });
    offset = match.index + match[0].length;
  }
  if (offset < text.length) spans.push({ text: text.slice(offset) });
  return spans;
}

export function articleBlocks(body) {
  return String(body ?? "").split(/\r?\n/).flatMap(line => {
    const text = line.trim();
    if (!text) return [];
    const image = text.match(imagePattern);
    if (image && isArticleId(image[2])) return [{ type: "image", alt: image[1], id: image[2] }];
    if (text === "---") return [{ type: "rule" }];
    const prefix = text.match(/^(#{1,3}|>|[-+]|\d+[.)])\s+/);
    const marker = prefix?.[1];
    const type = marker?.startsWith("#") ? (marker.length === 3 ? "subheading" : "heading")
      : marker === ">" ? "quote"
      : marker ? "list" : "paragraph";
    const bullet = type === "list" ? (/^\d/.test(marker) ? marker : "•") : "";
    return [{ type, bullet, spans: articleSpans(text.slice(prefix?.[0].length ?? 0)) }];
  });
}

export function articleImageIds(post, blocks) {
  return [...new Set([
    ...[post.cover_id].filter(isArticleId),
    ...blocks.filter(block => block.type === "image").map(block => block.id)
  ])];
}

export function articleFilename(post, extension) {
  const name = String(post.slug ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 160);
  return `${name || "zen-studio"}.${extension}`;
}

export function readArticlePath({ locale, slug }) {
  return `/read/${encodeURIComponent(locale)}/${encodeURIComponent(slug)}`;
}
