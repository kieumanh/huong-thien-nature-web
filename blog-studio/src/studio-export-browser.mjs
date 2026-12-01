import { articleBlocks, articleFilename, articleImageIds } from "./studio-article.mjs";
import { docx, DOCX_TYPE } from "./studio-docx-export.mjs";
import { ASSET_ROOT } from "./studio-release.mjs";

const imageLimit = 24;
const imageByteLimit = 6 * 1024 * 1024;
const imageMaxSide = 1400;

async function rasterImage(id, includePdf) {
  const response = await fetch("/media/" + id, { signal: AbortSignal.timeout(12_000) });
  if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) return null;
  const blob = await response.blob();
  if (blob.size > imageByteLimit) return null;

  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, imageMaxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = { id, width: canvas.width, height: canvas.height, ext: "jpg" };
    if (includePdf) return { ...result, uri: canvas.toDataURL("image/jpeg", 0.86) };
    const jpeg = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.86));
    return jpeg ? { ...result, data: new Uint8Array(await jpeg.arrayBuffer()) } : null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function buildArticleFile(post, format) {
  const blocks = articleBlocks(post.body);
  const imageIds = articleImageIds(post, blocks);
  const images = [];
  const pdf = format === "pdf";
  const engine = pdf ? await import(ASSET_ROOT + "/article-pdf.js") : null;

  // Decode one image at a time to keep exports usable on mobile.
  for (const id of imageIds.slice(0, imageLimit)) {
    const asset = await rasterImage(id, pdf).catch(() => null);
    if (asset) images.push(asset);
  }
  const blob = pdf ? await engine.buildPdf(post, blocks, images)
    : new Blob([docx(post, images, blocks)], { type: DOCX_TYPE });
  return { blob, filename: articleFilename(post, format), missingImages: imageIds.length - images.length };
}
