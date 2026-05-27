# Phase 2 — Capturing the source

Goal: get a faithful snapshot of the source page's **markup** (so you can read
its structure and copy verbatim text) and pull its **assets** (images, SVGs,
videos, fonts) into the repo. You measure styles live in Phase 4 — capture is
about structure and assets, not computed CSS.

Keep all raw capture material in an **ignored working directory** (`_source/`).
Only decoded, sensibly-named assets get copied into the app's public folder.
This keeps multi-megabyte snapshots and 200+ raw assets out of the deliverable.

```
_source/                      # gitignored
  extracted/
    page.html                 # the captured markup
    assets/                   # raw downloaded/decoded assets
    assets.json               # map: reference -> original URL (if available)
```

## Two capture realities

### A. You have a SingleFile capture
The [SingleFile](https://github.com/gildas-lormeau/SingleFile) browser extension
saves a page as one HTML file with assets inlined or referenced as
`#asset:NNNN.ext` placeholders plus an `assets.json` map. This is the most
faithful capture (it preserves the rendered DOM, including Elementor/builder
output). Decode placeholders into real files with
[../scripts/extract-assets.mjs](../scripts/extract-assets.mjs) (`--mode singlefile`).

### B. You only have the live URL
Fetch the rendered HTML and download referenced assets:
- Save the rendered DOM via Playwright (`browser_navigate` then read
  `document.documentElement.outerHTML` with `browser_evaluate`) — this captures
  builder output that a raw `curl` would miss.
- Run [../scripts/extract-assets.mjs](../scripts/extract-assets.mjs)
  (`--mode live --base <url>`) to parse `<img>`, `srcset`, `<source>`, CSS
  `url(...)`, and `<link rel=stylesheet>` references and download them, writing a
  `manifest.json` of original-URL → local-path.

Some assets (carousel images loaded by JS, preview videos) won't be in the
initial HTML. Grab those directly from their CDN/uploads URL once you spot them
in Phase 4 (`curl` the `wp-content/uploads/...` or `assets.website-files.com/...`
path).

## Platform notes (where assets live)

- **WordPress / Elementor**: `/wp-content/uploads/...`; SVGs are often inlined in
  the markup (copy them verbatim); fonts under `/wp-content/.../fonts`.
- **Webflow**: `assets.website-files.com/...` (or `cdn.prod.website-files.com`).
- **Squarespace**: `images.squarespace-cdn.com/...` with `?format=` params —
  request the original by dropping/raising the format size.
- **Wix**: `static.wixstatic.com/media/...`.
- **Framer**: `framerusercontent.com/...`.

## Naming as you import

When copying an asset into the app, give it a **descriptive, section-scoped
name** (`public/images/hero/signature-andy.svg`), not the source's hashed
filename. Future-you reading the diff will thank you. Record anything
non-obvious (original dimensions, why a specific variant was chosen) in the
section's tracking-table notes.

## Capturing copy

Pull user-facing text **verbatim** from the captured markup — don't paraphrase
headlines, testimonials, or CTAs. If the clone will localize later, still start
from the exact source strings so the visual match is honest.
