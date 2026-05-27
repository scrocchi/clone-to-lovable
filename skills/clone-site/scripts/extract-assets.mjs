#!/usr/bin/env node
/**
 * extract-assets.mjs — pragmatic asset extractor for site cloning.
 *
 * A *starting point*, not a full HTML parser: it sweeps a page for asset
 * references and pulls them into a folder so you don't hand-download dozens of
 * images. Review the output; tweak the regexes/filters for the source if needed.
 *
 * Requires Node 18+ (global fetch). No dependencies.
 *
 * Modes:
 *   --mode live        Download referenced assets from the web.
 *   --mode singlefile  Decode embedded data: URIs from a saved HTML file.
 *
 * Usage:
 *   node extract-assets.mjs --mode live --url https://example.com --out _source/extracted/assets
 *   node extract-assets.mjs --mode live --html page.html --base https://example.com --out out/
 *   node extract-assets.mjs --mode singlefile --html capture.html --out _source/extracted/assets
 *
 * Writes <out>/manifest.json mapping original reference -> local filename.
 */

import { writeFile, mkdir, readFile } from "node:fs/promises";
import { join, basename, extname } from "node:path";
import { createHash } from "node:crypto";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith("--")) acc.push([a.slice(2), arr[i + 1]?.startsWith("--") ? true : arr[i + 1]]);
    return acc;
  }, []),
);

const mode = args.mode ?? "live";
const out = args.out ?? "assets";
const ASSET_EXT = /\.(png|jpe?g|gif|svg|webp|avif|mp4|webm|woff2?|ttf|otf|eot|ico|css)(\?|#|$)/i;

const MIME_EXT = {
  "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif",
  "image/svg+xml": "svg", "image/webp": "webp", "image/avif": "avif",
  "video/mp4": "mp4", "video/webm": "webm", "font/woff2": "woff2",
  "font/woff": "woff", "font/ttf": "ttf", "application/font-woff": "woff",
};

function refsFromHtml(html) {
  const refs = new Set();
  const add = (u) => u && !u.startsWith("data:") && refs.add(u.trim());
  for (const m of html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) add(m[1]);
  for (const m of html.matchAll(/srcset\s*=\s*["']([^"']+)["']/gi))
    for (const part of m[1].split(",")) add(part.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) add(m[1]);
  return [...refs];
}

function nameFor(url, used) {
  let name = basename(new URL(url, "https://x/").pathname) || "asset";
  name = name.split("?")[0].split("#")[0] || "asset";
  if (!extname(name)) name += ".bin";
  if (used.has(name)) {
    const h = createHash("md5").update(url).digest("hex").slice(0, 6);
    name = `${h}-${name}`;
  }
  used.add(name);
  return name;
}

async function live() {
  let html = "";
  let base = args.base;
  if (args.html) html = await readFile(args.html, "utf8");
  else if (args.url) {
    base = base ?? args.url;
    html = await (await fetch(args.url)).text();
  } else throw new Error("live mode needs --url or --html (+ --base)");

  await mkdir(out, { recursive: true });
  const refs = refsFromHtml(html)
    .map((r) => { try { return new URL(r, base).href; } catch { return null; } })
    .filter((u) => u && ASSET_EXT.test(u));

  // Shallow second pass: pull url(...) refs out of linked CSS (fonts, bg images).
  const cssUrls = refs.filter((u) => /\.css(\?|#|$)/i.test(u));
  for (const css of cssUrls) {
    try {
      const text = await (await fetch(css)).text();
      for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
        try { const u = new URL(m[1], css).href; if (ASSET_EXT.test(u)) refs.push(u); } catch {}
      }
    } catch {}
  }

  const used = new Set();
  const manifest = {};
  for (const url of [...new Set(refs)]) {
    try {
      const res = await fetch(url);
      if (!res.ok) { console.warn(`skip ${res.status}: ${url}`); continue; }
      const buf = Buffer.from(await res.arrayBuffer());
      const name = nameFor(url, used);
      await writeFile(join(out, name), buf);
      manifest[url] = name;
      console.log(`✓ ${name}  ←  ${url}`);
    } catch (e) { console.warn(`fail: ${url} (${e.message})`); }
  }
  await writeFile(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`\n${Object.keys(manifest).length} assets → ${out}/`);
}

async function singlefile() {
  if (!args.html) throw new Error("singlefile mode needs --html <capture.html>");
  const html = await readFile(args.html, "utf8");
  await mkdir(out, { recursive: true });
  const manifest = {};
  let i = 0;
  for (const m of html.matchAll(/data:([^;,]+)(;base64)?,([^"')\s]+)/gi)) {
    const [, mime, b64, data] = m;
    const ext = MIME_EXT[mime] ?? (mime.split("/")[1] || "bin");
    const buf = b64 ? Buffer.from(data, "base64") : Buffer.from(decodeURIComponent(data));
    const name = `asset-${String(i).padStart(4, "0")}.${ext}`;
    await writeFile(join(out, name), buf);
    manifest[`data:${mime}#${i}`] = name;
    i++;
  }
  await writeFile(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`Decoded ${i} embedded assets → ${out}/`);
}

(mode === "singlefile" ? singlefile() : live()).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
