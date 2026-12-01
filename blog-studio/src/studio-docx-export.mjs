import { articleBlocks, articleFilename, articleImageIds, isArticleId } from "./studio-article.mjs";

// Word OOXML and ZIP archive generator. No remote conversion service required.
const T=new TextEncoder(),utf=s=>T.encode(String(s));
const join=a=>{let n=a.reduce((s,x)=>s+x.length,0),r=new Uint8Array(n),p=0;for(const x of a){r.set(x,p);p+=x.length}return r};
const b2=n=>new Uint8Array([n&255,(n>>>8)&255]),b4=n=>new Uint8Array([n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]);
const C=(()=>{let a=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let z=0;z<8;z++)c=c&1?0xedb88320^(c>>>1):c>>>1;a[i]=c}return a})();
const crc=d=>{let c=-1;for(let x of d)c=C[(c^x)&255]^(c>>>8);return(c^-1)>>>0};
export function zip(entries){
 let local=[],central=[],offset=0;
 for(const [name,blob] of entries){let n=utf(name),d=blob instanceof Uint8Array?blob:utf(blob),len=d.length,check=crc(d);
 if(len>35e6)throw Error("File too large");let lh=join([b4(0x04034b50),b2(20),b2(0x0800),b2(0),b2(0),b2(0),b4(check),b4(len),b4(len),b2(n.length),b2(0),n]);
 local.push(lh,d);central.push(join([b4(0x02014b50),b2(20),b2(20),b2(0x0800),b2(0),b2(0),b2(0),b4(check),b4(len),b4(len),b2(n.length),b2(0),b2(0),b2(0),b2(0),b4(0),b4(offset),n]));offset+=lh.length+len}
 let cd=join(central);return join([...local,cd,b4(0x06054b50),b2(0),b2(0),b2(central.length),b2(central.length),b4(cd.length),b4(offset),b2(0)]);
}

const officeRels = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
const packageRels = "http://schemas.openxmlformats.org/package/2006/relationships";
const wordNs = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
export const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const imageExtensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
const xml = value => String(value ?? "").replace(/\p{Surrogate}/gu, "\ufffd")
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
  .replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);

const paragraphStyles = [
  { id: "Normal", size: 23, after: 190 },
  { id: "Title", size: 48, after: 320, font: "Georgia", color: "243F32", bold: true },
  { id: "Lead", size: 26, after: 300, color: "586557" },
  { id: "Heading1", size: 32, before: 270, after: 120, font: "Georgia", color: "243F32", bold: true },
  { id: "Heading2", size: 27, before: 200, after: 120, color: "243F32", bold: true },
  { id: "Quote", size: 23, before: 80, after: 200, indent: 340, color: "713C63", italics: true },
  { id: "Caption", size: 19, after: 160, color: "586557", italics: true },
  { id: "Rule", size: 16, before: 120, after: 240, color: "855510" }
];
const blockStyles = { heading: "Heading1", subheading: "Heading2", quote: "Quote" };
const styles = '<w:styles xmlns:w="' + wordNs + '">' + paragraphStyles.map(style => {
  const font = style.font ?? "Calibri";
  const heading = /^Heading/.test(style.id);
  return '<w:style w:type="paragraph" w:styleId="' + style.id + '"' + (style.id === "Normal" ? ' w:default="1"' : '') +
    '><w:name w:val="' + style.id + '"/><w:pPr>' + (heading ? '<w:keepNext/>' : '') +
    '<w:spacing w:before="' + (style.before ?? 0) + '" w:after="' + style.after + '"/>' +
    (style.indent ? '<w:ind w:left="' + style.indent + '"/>' : '') +
    (heading ? '<w:outlineLvl w:val="' + (style.id === "Heading1" ? 0 : 1) + '"/>' : '') +
    '</w:pPr><w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>' +
    (style.bold ? '<w:b/>' : '') + (style.italics ? '<w:i/>' : '') +
    '<w:color w:val="' + (style.color ?? "27232C") + '"/><w:sz w:val="' + style.size + '"/></w:rPr></w:style>';
}).join("") + '</w:styles>';

function relationship(id, type, target, external = false) {
  return '<Relationship Id="' + id + '" Type="' + officeRels + type + '" Target="' + xml(target) + '"' +
    (external ? ' TargetMode="External"' : '') + '/>';
}

function relationships(entries) {
  return '<Relationships xmlns="' + packageRels + '">' + entries.join("") + '</Relationships>';
}

function paragraph(spans, style, links) {
  const runs = spans.map(span => {
    const properties = (span.bold ? '<w:b/>' : '') + (span.italics ? '<w:i/>' : '') +
      (span.link ? '<w:color w:val="713C63"/><w:u w:val="single"/>' : '');
    const run = '<w:r>' + (properties ? '<w:rPr>' + properties + '</w:rPr>' : '') +
      '<w:t xml:space="preserve">' + xml(span.text) + '</w:t></w:r>';
    if (!span.link) return run;
    const id = "link" + (links.length + 1);
    links.push(relationship(id, "hyperlink", span.link, true));
    return '<w:hyperlink r:id="' + id + '">' + run + '</w:hyperlink>';
  });
  return '<w:p><w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>' + runs.join("") + '</w:p>';
}

function picture(asset, occurrence, alt) {
  const width = asset.width || 16;
  const height = asset.height || 9;
  const scale = Math.min(5090000 / width, 4060000 / height);
  const cx = Math.round(width * scale);
  const cy = Math.round(height * scale);
  const name = xml(alt || "Ảnh minh họa");
  return '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline>' +
    '<wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + occurrence + '" name="Ảnh ' +
    occurrence + '" descr="' + name + '"/><a:graphic>' +
    '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>' +
    '<pic:nvPicPr><pic:cNvPr id="' + occurrence + '" name="' + name + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
    '<pic:blipFill><a:blip r:embed="' + asset.rel + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
    '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>' +
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>' +
    '</wp:inline></w:drawing></w:r></w:p>';
}

function types() {
  const imageTypes = Object.entries(imageExtensions).map(([type, ext]) =>
    '<Default Extension="' + ext + '" ContentType="' + type + '"/>').join("");
  return '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' + imageTypes +
    '<Override PartName="/word/document.xml" ContentType="' + DOCX_TYPE + '.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '</Types>';
}

export function docx(post, images, blocks = articleBlocks(post.body)) {
  const lookup = new Map(images.map((image, index) => [image.id, { ...image, rel: "image" + (index + 1) }]));
  const links = [];
  const plain = (value, style) => paragraph([{ text: value }], style, links);
  const lines = [plain(post.title, "Title")];
  if (post.excerpt) lines.push(plain(post.excerpt, "Lead"));
  let occurrence = 0;
  const cover = lookup.get(post.cover_id);
  if (cover) lines.push(picture(cover, ++occurrence, ""));

  for (const block of blocks) {
    if (block.type === "image") {
      const asset = lookup.get(block.id);
      if (asset) lines.push(picture(asset, ++occurrence, block.alt));
      else if (block.alt) lines.push(plain(block.alt, "Caption"));
    } else if (block.type === "rule") {
      lines.push(plain("─────", "Rule"));
    } else {
      const spans = block.bullet ? [{ text: block.bullet + " " }, ...block.spans] : block.spans;
      lines.push(paragraph(spans, blockStyles[block.type] ?? "Normal", links));
    }
  }

  const document = '<?xml version="1.0" encoding="utf-8"?>' +
    '<w:document xmlns:w="' + wordNs + '" xmlns:r="' + officeRels.slice(0, -1) + '" ' +
    'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
    'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>' +
    lines.join("") + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
    '<w:pgMar w:top="1100" w:right="1100" w:bottom="1100" w:left="1100" w:header="720" w:footer="720" w:gutter="0"/>' +
    '</w:sectPr></w:body></w:document>';
  const media = [...lookup.values()];
  const documentRels = relationships([
    relationship("styles", "styles", "styles.xml"),
    ...links,
    ...media.map(image => relationship(image.rel, "image", "media/" + image.rel + "." + image.ext))
  ]);

  return zip([
    ["[Content_Types].xml", types()],
    ["_rels/.rels", relationships([relationship("document", "officeDocument", "word/document.xml")])],
    ["word/document.xml", document],
    ["word/styles.xml", styles],
    ["word/_rels/document.xml.rels", documentRels],
    ...media.map(image => ["word/media/" + image.rel + "." + image.ext, image.data])
  ]);
}

const maxArchiveImages = 28_000_000;
const archiveHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const error = (message, status) => Response.json({ error: message }, { status, headers: archiveHeaders });

async function imagesFor(post, blocks, env, budget) {
  const images = [];
  for (const id of articleImageIds(post, blocks).slice(0, 12)) {
    const row = await env.DB.prepare("SELECT storage_key,content_type,byte_size FROM media WHERE id=?").bind(id).first();
    const ext = imageExtensions[row?.content_type];
    if (!ext || row.byte_size > 4_000_000) continue;
    if (row.byte_size > budget) return null;
    const file = await env.MEDIA.get(row.storage_key);
    if (!file) continue;
    const data = new Uint8Array(await file.arrayBuffer());
    if (data.byteLength > budget) return null;
    budget -= data.byteLength;
    images.push({ id, ext, data });
  }
  return images;
}

export async function exportBundle(request, env, user) {
  if (!user) return error("Đăng nhập để xuất file.", 401);
  const url = new URL(request.url);
  const ids = [...new Set((url.searchParams.get("ids") ?? "").split(",").filter(Boolean))];
  const format = url.searchParams.get("format");
  if (!ids.length || ids.length > 20 || !ids.every(isArticleId)) return error("Chọn từ 1 đến 20 bài viết.", 400);
  if (format === "docx" && ids.length !== 1) return error("Chọn một bài để xuất DOCX.", 400);

  const entries = [["README.txt", "Zen Studio. Mỗi thư mục có bài DOCX, Markdown và ảnh đi kèm."]];
  let budget = maxArchiveImages;
  for (const id of ids) {
    const post = await env.DB.prepare("SELECT locale, slug, title, excerpt, body, cover_id FROM posts WHERE id=? AND deleted_at IS NULL").bind(id).first();
    if (!post) return error("Bài viết không tồn tại.", 404);
    const blocks = articleBlocks(post.body);
    const images = await imagesFor(post, blocks, env, budget);
    if (!images) return error("Ảnh vượt quá 28 MB. Hãy chọn ít bài hơn.", 413);
    budget -= images.reduce((sum, image) => sum + image.data.byteLength, 0);
    const bytes = docx(post, images, blocks);
    const filename = articleFilename(post, "docx");
    if (format === "docx") {
      return new Response(bytes, { headers: { ...archiveHeaders, "Content-Type": DOCX_TYPE, "Content-Disposition": 'attachment; filename="' + filename + '"' } });
    }
    const folder = "huong-thien-studio/" + (post.locale === "en" ? "en" : "vi") + "-" + filename.slice(0, -5) + "/";
    entries.push([folder + filename, bytes], [folder + articleFilename(post, "md"), "# " + post.title + "\n\n" + (post.excerpt ?? "") + "\n\n" + (post.body ?? "")]);
    for (const image of images) entries.push([folder + "images/" + image.id + "." + image.ext, image.data]);
  }
  return new Response(zip(entries), { headers: { ...archiveHeaders, "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="huong-thien-studio-articles.zip"' } });
}
