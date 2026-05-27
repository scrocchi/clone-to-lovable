---
name: clone-site
description: >-
  Clone an existing website pixel-perfect into a Lovable-managed modern web app
  (TanStack Start / React + Tailwind), one section at a time, enforcing
  measure-don't-guess and mobile-first discipline. Use this skill whenever the
  user wants to rebuild, migrate, re-platform, or clone a website or landing
  page into Lovable — from WordPress/Elementor, Webflow, Squarespace, Wix,
  Framer, or any live URL — even when they don't say the word "clone".
  Triggers include "recreate this site in Lovable", "migrate our marketing
  page", "pixel-perfect copy of X", "rebuild example.com", "move this WP site
  to a modern stack". Do NOT use for greenfield design with no reference site,
  or for targets other than Lovable.
---

# Clone a site into Lovable

Rebuild an existing website **pixel-perfect** inside a Lovable-managed modern
web app (TanStack Start / React + Tailwind), section by section. The output is
a working Lovable project whose pages match the source at every breakpoint.

## Why this skill exists

The hard part of cloning a site is not writing components — any capable model
can produce a plausible-looking section. The hard part is **resisting the urge
to approximate**. A clone that is "close enough by eye" reads as a cheap knockoff:
the spacing is off by 8px, the gold is a slightly different gold, the mobile
layout reflows wrong. The difference between a clone and an imitation is whether
you **measured** or **guessed**.

This skill encodes three disciplines that are easy to skip under time pressure
and expensive to retrofit:

1. **Measure, don't guess.** Every color, size, spacing, font and breakpoint
   behavior comes from reading the live site's computed styles — never from
   eyeballing a screenshot. See [references/03-measure.md](references/03-measure.md).
2. **Mobile-first, verified.** Phones are the majority of traffic and the
   easiest thing to get wrong. Build and verify the small breakpoint *before*
   desktop, every time. This is the single most common miss.
3. **One section, one commit.** Clone the page in small, independently
   verifiable units. A focused commit per section keeps the diff reviewable and
   makes regressions easy to bisect.

If you internalize nothing else: **open the live site, measure it, and check the
phone first.**

## Prerequisites

- **Playwright MCP** — to drive and measure the live site (`browser_navigate`,
  `browser_resize`, `browser_evaluate`, `browser_take_screenshot`). This is the
  measuring tape; without it you are guessing.
- **Lovable MCP** — the target (`create_project`, `query_database`,
  `deploy_project`, `set_project_knowledge`, etc.). See
  [references/05-lovable.md](references/05-lovable.md).
- **git** + **gh** — small commits per section; never force-push the main branch.
- A way to reach the **source site** (a live URL, and/or a saved capture).

If a prerequisite is missing, say so and stop — don't fake measurements.

## The pipeline

Work through these phases in order. Phase 4 is the loop you spend most time in.

### Phase 0 — Intake
Confirm with the user, briefly: the **source URL**, the **scope** (which
page(s)/sections, or "the whole home page"), and the **target** (a new Lovable
project, or an existing repo). Detect the **source platform** (WordPress/
Elementor, Webflow, Squarespace, Wix, Framer, custom) — it changes how you
capture assets. Don't over-interview; one round of questions is usually enough.

### Phase 1 — Target setup
Stand up the Lovable project (or open the existing repo) and establish the
**design tokens** (brand fonts, color palette, container widths) by measuring,
recording them in [templates/design-tokens.md](templates/design-tokens.md).
Lovable specifics (create a `modern` project, the auto-push/rebase behavior,
keeping the Lovable bot from fighting your edits) live in
[references/05-lovable.md](references/05-lovable.md).

### Phase 2 — Capture the source
Snapshot the source markup and pull its assets into the repo. Methods vary by
platform and by whether you have a SingleFile capture or only the live URL. See
[references/01-capture.md](references/01-capture.md) and the helper
[scripts/extract-assets.mjs](scripts/extract-assets.mjs).

### Phase 3 — Inventory the sections
Walk the page top-to-bottom and enumerate it into a **living tracking table**
(one row per section, with status and notes). This becomes the shared map of
the work. See [references/02-inventory.md](references/02-inventory.md) and
[templates/section-table.md](templates/section-table.md).

### Phase 4 — Clone, section by section (the loop)
For each section, run the full loop: locate → measure live (1440 + 390) → pull
assets → build the component → QA both breakpoints against the live site →
update the tracking table → commit. This is the core of the work and has its own
checklist in [references/04-section-loop.md](references/04-section-loop.md).

### Phase 5 — Cross-cutting QA
Once sections are in, verify the things that only show up assembled: full-page
diff at both breakpoints, that lazy-loaded images appear, that interactive
controls (carousels, menus, forms) actually work after hydration, and that all
links/CTAs point where the user specified (a common source-site link may need
to be re-pointed — confirm the rule with the user).

### Phase 6 — Ship
Push to the main branch (pull `--rebase` first if a bot shares the branch), and
deploy only with the user's explicit OK — a production publish is outward-facing.
See [references/05-lovable.md](references/05-lovable.md).

## Hard rules (the gates)

- **Pixel-perfect, not an imitation.** If you didn't measure it, you don't know
  it. Arbitrary Tailwind values (`text-[32px]`, `bg-[#3B332A]`,
  `tracking-[-0.02em]`) are correct when the design demands them — don't round
  to the nearest token.
- **Verify mobile before desktop**, every section. Resize to the phone width and
  screenshot first.
- **One section per commit.** Small, focused, reviewable. Never amend shared
  history; never force-push main.
- **Re-point links deliberately.** Source sites often link to checkout/account
  flows that don't exist in the clone. Confirm the routing rule with the user
  and apply it consistently; don't blindly copy hrefs.
- **Keep capture material out of the deliverable.** Raw snapshots/assets live in
  an ignored `_source/` working dir; only decoded, named assets go into the app.

## Definition of done (per section)

A section is done when, at **both** the desktop and phone breakpoints, a
full-page screenshot of the clone is indistinguishable from the live site for
that section; its assets are committed under the app's public assets; the
tracking table row is updated; and there's a single focused commit for it.
