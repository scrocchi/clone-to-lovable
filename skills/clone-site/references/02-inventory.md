# Phase 3 — Inventory the sections

Before building anything, turn the page into a **list of sections** you can
track. This does three things: it makes the scope concrete, it gives you and the
user a shared map, and it lets you commit progress in reviewable units.

## How to section a page

Walk the page top-to-bottom in the browser and cut it at **visual/semantic
boundaries** — a hero, a feature band, a testimonial carousel, a pricing block,
a footer. A good section is something you'd describe in one phrase and build as
one component. Site chrome (announcement bar, header/nav, sticky CTA, footer)
are sections too.

For each section capture, in the tracking table:
- a short **name** (`Hero`, `PopularStyles`, `PaymentBanner`),
- its **order** on the page,
- the **anchor** to find it again (a stable class/id from the captured markup,
  or a screenshot),
- **status** (`todo` / `in progress` / `done`) and any **known deviation**.

Use [../templates/section-table.md](../templates/section-table.md) as the
starting structure. Keep it updated as a *living* document — it is the source of
truth for "what's left".

## Locating a section in the capture

To build a section you need its exact markup and text. Find it in
`_source/extracted/page.html`:
- `grep -n` by a piece of **visible text** ("Get Yours Inspired"), or
- by the builder's element id/class (`elementor-element-<id>`, Webflow's
  `w-...` classes, etc.).

## Order matters

Record the live page's section order and wire components in that exact order in
the target. A clone that has the right sections in the wrong order is still
wrong.

## Scope discipline

If the user asked for "the home page", inventory the whole home page but
**clone one section at a time** (Phase 4). Don't let "do the home page" become
an excuse to build everything half-measured in one giant commit. Finish and
verify each section before starting the next.
