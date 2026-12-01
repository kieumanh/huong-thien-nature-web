import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { ASSET_ROOT } from "../src/studio-release.mjs";
import { STUDIO_JS } from "../src/studio-client-zen-v134.mjs";

const local = path => new URL(path, import.meta.url);
const load = path => readFile(local(path), "utf8");
const scriptType = "text/javascript; charset=utf-8";

async function bundled(path) {
  const result = await build({
    entryPoints: [fileURLToPath(local(path))],
    bundle: true,
    minify: true,
    platform: "browser",
    format: "esm",
    target: "es2022",
    legalComments: "inline",
    write: false
  });
  return result.outputFiles[0].contents;
}

const [features, theme, tokens, typeStyles, documents, pdf] = await Promise.all([
  load("../src/studio-interactions.js"),
  load("../src/studio-living-zen.css"),
  load("../../src/styles/tokens.css"),
  load("../../src/styles/handwritten.css"),
  bundled("../src/studio-export-browser.mjs"),
  bundled("../src/studio-pdf-browser.mjs")
]);

const init = "init();\n})();";
if (!STUDIO_JS.endsWith(init)) throw new Error("Zen Studio 1.3.4 client entry changed");
const studio = STUDIO_JS.slice(0, -init.length) + "\n" + features.replaceAll("__STUDIO_ASSETS__", ASSET_ROOT) + "\n" + init;
const fontFaces = (typeStyles.match(/@font-face\s*\{[^}]+\}/g) ?? []).join("\n").replaceAll("/fonts/", ASSET_ROOT + "/");
const css = tokens + "\n" + fontFaces + "\n" + theme;
const fontNames = [...new Set([...fontFaces.matchAll(/\/([^/"]+\.woff2)"/g)].map(match => match[1]))];
const fonts = await Promise.all(fontNames.map(async name => [name, "font/woff2", await readFile(local("../../public/fonts/" + name)), false]));
const assets = [
  ["theme.css", "text/css; charset=utf-8", css, true],
  ["studio.js", scriptType, studio, true],
  ["article-export.js", scriptType, documents, true],
  ["article-pdf.js", scriptType, pdf, true],
  ...fonts
].map(([name, type, value, compress]) => [name, {
  type, gzipped: compress, data: (compress ? gzipSync(value, { level: 9 }) : value).toString("base64")
}]);

await mkdir(local("../.wrangler/"), { recursive: true });
await writeFile(local("../.wrangler/studio-assets.mjs"), "export const ASSETS = " + JSON.stringify(Object.fromEntries(assets)) + ";\n");
