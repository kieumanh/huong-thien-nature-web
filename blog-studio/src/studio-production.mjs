import core from "./studio-api-journal.mjs";
import { readership } from "./studio-prod-zen-v134.mjs";
import { account } from "./studio-api-v7.mjs";
import { isArticleId, readArticlePath } from "./studio-article.mjs";
import { readerHtml } from "./studio-reader.mjs";
import { exportBundle } from "./studio-docx-export.mjs";
import { applyZenBrand } from "./studio-zen-theme-v133.mjs";
import { STUDIO_JS } from "./studio-client-v6.mjs";
import { STUDIO_EDITORIAL_CSS } from "./studio-editorial-css-v130.mjs";
import { STUDIO_NATURE_CSS_V131 } from "./studio-nature-css-v131.mjs";
import { DEMO_SHIM, DEMO_STYLE, DEMO_CTA, DEMO_BANNER } from "./studio-demo-v132.mjs";
import { ASSET_ROOT, VERSION } from "./studio-release.mjs";
import { ASSETS } from "../.wrangler/studio-assets.mjs";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const answer = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { ...privateHeaders, ...headers } });
const methodNotAllowed = () => answer({ error: "Chỉ hỗ trợ phương thức GET." }, 405, { Allow: "GET" });
const htmlCsp = "default-src 'none'; connect-src 'self'; img-src 'self' data: blob: https:; " +
  "script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; " +
  "base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const readerCsp = "default-src 'none'; img-src 'self' https:; style-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'";
const readStyle = '<link rel="stylesheet" href="' + ASSET_ROOT + '/theme.css">';
const studioScript = '<script defer src="' + ASSET_ROOT + '/studio.js"></script>';
const logoPath = "https://huongthiennature.com/media/huong-thien-logo-forest.webp";

function staticAsset(request, pathname) {
  const name = pathname.slice(ASSET_ROOT.length + 1);
  if (!Object.hasOwn(ASSETS, name)) return answer({ error: "Không tìm thấy tệp." }, 404);
  if (!["GET", "HEAD"].includes(request.method)) return methodNotAllowed();
  const asset = ASSETS[name];
  const headers = new Headers({
    "Content-Type": asset.type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin"
  });
  if (asset.gzipped) headers.set("Content-Encoding", "gzip");
  const body = request.method === "HEAD" ? null : Uint8Array.fromBase64(asset.data);
  return new Response(body, { headers, encodeBody: "manual" });
}

function brandedHtml(html, path, isDemo) {
  if (path.startsWith("/read/")) {
    return html.replace("</head>", readStyle + '<link rel="icon" href="' + logoPath + '" type="image/webp"></head>');
  }
  let page = applyZenBrand(html.replace("<script>" + STUDIO_JS + "</script>", studioScript))
    .replaceAll("CONTENT MANAGEMENT", "Hương Thiền Nature")
    .replaceAll("PHIÊN BẢN 1.1.0", "PHIÊN BẢN " + VERSION);
  if (["/", "/login", "/demo", "/demo/"].includes(path)) {
    const shellStyles = "<style>" + STUDIO_EDITORIAL_CSS + STUDIO_NATURE_CSS_V131 + DEMO_STYLE + "</style>";
    page = page.replace("</head>", shellStyles + (isDemo ? "<script>" + DEMO_SHIM + "</script>" : "") + "</head>");
    if (isDemo) page = page.replace("</body>", DEMO_BANNER + "</body>");
    else page = page.replace('<div class="authlinks">', DEMO_CTA + '<div class="authlinks">');
    page = page.replace(/(<section id="signin"[^>]*>)([\s\S]*?)(<\/section>)/, (_, opening, form, closing) =>
      opening + '<div class="studio-signin-fields">' + form +
      '<small class="studio-login-version">Zen Studio v' + VERSION + '</small></div>' +
      '<div class="studio-signin-scene" aria-hidden="true"><img src="https://huongthiennature.com/media/journey/sunset-lake-path-640.webp" alt="" width="640" height="853" decoding="async"></div>' + closing
    );
  }
  return page.replace("</head>", readStyle + "</head>");
}

async function currentDashboard(response, env) {
  const baseline = await response.json();
  try {
    const data = await readership(env);
    const days = data.readerDaily.slice(-30);
    const studio = days.reduce((sum, day) => sum + day.studio, 0);
    const nature = days.reduce((sum, day) => sum + day.nature, 0);
    return answer({ ...baseline, ...data, version: VERSION,
      counts: { ...baseline.counts, views30d: studio + nature, studio30d: studio, nature30d: nature } });
  } catch (error) {
    console.error("Zen Studio readership unavailable", error?.message);
    return answer({ ...baseline, version: VERSION });
  }
}

async function exportPost(request, env, id) {
  if (!await account(request, env)) return answer({ error: "Đăng nhập để xuất bài viết." }, 401);
  if (!isArticleId(id)) return answer({ error: "Mã bài viết không hợp lệ." }, 400);
  const post = await env.DB.prepare(
    "SELECT id, locale, slug, title, excerpt, body, cover_id, status FROM posts WHERE id=? AND deleted_at IS NULL"
  ).bind(id).first();
  if (!post) return answer({ error: "Bài viết không tồn tại." }, 404);
  return answer({ post: { ...post, share_path: post.status === "published" ? "/share/" + post.id : null } });
}

async function shareArticle(env, id) {
  const post = isArticleId(id) && await env.DB.prepare(
    "SELECT locale, slug FROM posts WHERE id=? AND status='published' AND deleted_at IS NULL"
  ).bind(id).first();
  if (!post) {
    const html = readerHtml(null, "vi").replace("</head>", readStyle + "</head>");
    return new Response(html, {
      status: 404,
      headers: { ...privateHeaders, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": readerCsp }
    });
  }
  return new Response(null, { status: 302, headers: { ...privateHeaders, Location: readArticlePath(post) } });
}

const demoImages = {
  1: "hero-canopy-v2.webp", 2: "practice-cushion-v2.webp", 3: "hero-canopy-v2.webp"
};
async function demoImage(number) {
  const image = await fetch("https://huongthiennature.com/media/" + demoImages[number]);
  if (!image.ok || !image.headers.get("Content-Type")?.startsWith("image/")) return answer({ error: "Không tìm thấy ảnh." }, 404);
  return new Response(image.body, {
    headers: { "Content-Type": image.headers.get("Content-Type"), "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" }
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path.startsWith(ASSET_ROOT + "/")) return staticAsset(request, path);
      if (path === "/api/studio/export-post") {
        if (request.method !== "GET") return methodNotAllowed();
        return await exportPost(request, env, url.searchParams.get("id"));
      }
      if (path === "/api/studio/export-word") {
        if (request.method !== "GET") return methodNotAllowed();
        return await exportBundle(request, env, await account(request, env));
      }
      if (request.method === "GET" && path === "/api/health") {
        return answer({ ok: true, version: VERSION, product: "Zen Studio", platform: "Cloudflare Workers + D1 + R2" });
      }
      if (request.method === "GET" && path.startsWith("/share/")) {
        return await shareArticle(env, path.slice("/share/".length));
      }
      const demoMedia = path.match(/^\/media\/d2000000-0000-4000-8000-00000000000([123])$/);
      if (request.method === "GET" && demoMedia) return await demoImage(demoMedia[1]);

      const isDemo = path === "/demo" || path === "/demo/";
      const target = isDemo ? new Request(new URL("/", request.url), request) : request;
      const response = await core.fetch(target, env, ctx);
      if (path === "/api/studio/dashboard" && response.ok) {
        return await currentDashboard(response, env);
      }
      if (request.method !== "GET" || !response.headers.get("Content-Type")?.includes("text/html")) return response;
      const headers = new Headers(response.headers);
      headers.delete("Content-Length");
      headers.set("Content-Security-Policy", path.startsWith("/read/") ? readerCsp : htmlCsp);
      if (isDemo) headers.set("X-Robots-Tag", "noindex,nofollow,noarchive");
      return new Response(brandedHtml(await response.text(), path, isDemo), { status: response.status, headers });
    } catch (error) {
      console.error("Zen Studio request failed", { path, message: error?.message });
      return answer({ error: "Zen Studio chưa thể xử lý yêu cầu. Vui lòng thử lại." }, 503);
    }
  }
};
