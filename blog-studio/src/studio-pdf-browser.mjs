import pdfMake from "pdfmake/build/pdfmake.min.js";
import pdfFonts from "pdfmake/build/vfs_fonts.js";

pdfMake.addVirtualFileSystem(pdfFonts);

const namedStyles = { heading: "heading", subheading: "subheading", quote: "quote" };

export function buildPdf(post, blocks, images) {
  const text = (value, style) => ({ text: value, style });
  const content = [text(post.title, "title")];
  if (post.excerpt) content.push(text(post.excerpt, "lead"));

  const byId = new Map(images.map((image, index) => [image.id, "image" + index]));
  const imageNode = id => ({ image: byId.get(id), fit: [489, 394], alignment: "center", margin: [0, 5, 0, 12] });
  if (byId.has(post.cover_id)) content.push(imageNode(post.cover_id));

  for (const block of blocks) {
    if (block.type === "image") {
      if (byId.has(block.id)) content.push(imageNode(block.id));
      else if (block.alt) content.push(text(block.alt, "caption"));
    } else if (block.type === "rule") {
      content.push({ margin: [0, 9, 0, 14], canvas: [{ type: "line", x1: 0, y1: 0, x2: 489, y2: 0, lineWidth: 0.7, lineColor: "#e2cd9c" }] });
    } else {
      const runs = block.spans.map(span => span.link ? { ...span, color: "#713c63", decoration: "underline" } : span);
      if (block.bullet) runs.unshift({ text: block.bullet + "  " });
      content.push({ text: runs, style: namedStyles[block.type] ?? "body" });
    }
  }

  return pdfMake.createPdf({
    pageSize: "A4",
    pageMargins: [53, 62, 53, 57],
    info: { title: post.title, creator: "Zen Studio", subject: post.excerpt || undefined },
    header: { text: "Zen Studio · Hương Thiền Nature", color: "#586557", fontSize: 9, margin: [53, 28, 53, 0] },
    footer: (page, count) => ({ text: page + " / " + count, alignment: "right", color: "#586557", fontSize: 9, margin: [53, 15, 53, 0] }),
    defaultStyle: { font: "Roboto", fontSize: 11.5, color: "#27232c", lineHeight: 1.35 },
    styles: {
      title: { fontSize: 26, bold: true, lineHeight: 1.18, color: "#243f32", margin: [0, 0, 0, 15] },
      lead: { fontSize: 13, italics: true, color: "#586557", margin: [0, 0, 0, 14] },
      heading: { fontSize: 17, bold: true, color: "#243f32", margin: [0, 12, 0, 5] },
      subheading: { fontSize: 14, bold: true, color: "#243f32", margin: [0, 10, 0, 4] },
      body: { margin: [0, 0, 0, 8] },
      quote: { italics: true, color: "#713c63", margin: [16, 3, 0, 9] },
      caption: { italics: true, fontSize: 10, color: "#586557", margin: [0, 0, 0, 8] }
    },
    images: Object.fromEntries(images.map((image, index) => ["image" + index, image.uri])),
    content
  }).getBlob();
}
