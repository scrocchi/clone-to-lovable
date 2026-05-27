# Design tokens (template)

Fill this in during Phase 1 by **measuring** the live site (don't guess). Reuse
these exact values everywhere so the same gold is the same gold and the same
container width is the same container width across sections.

## Colors

Collect every distinct background/text/accent color you measure into one place.

| Token | Hex | Where it's used |
|-------|-----|-----------------|
| accent / brand | `#______` | CTA buttons, links |
| heading text | `#______` | h1/h2 |
| body text | `#______` | paragraphs |
| band A bg | `#______` | e.g. hero / navy band |
| band B bg | `#______` | e.g. cream band |
| … | | |

## Typography

| Role | Family | Sizes (mobile / desktop) | Weight | Notes |
|------|--------|--------------------------|--------|-------|
| Headings | `______` | `__px / __px` | | tracking, line-height |
| Body | `______` | `__px / __px` | | |
| Accent/special | `______` | | | |

Match families in Tailwind, e.g. `font-[family-name:Lato,sans-serif]`. Confirm
the font files are loaded (Phase 2 capture).

## Layout

| Token | Value | Notes |
|-------|-------|-------|
| Container max-width | `____px` | section content width |
| Section padding (mobile / desktop) | `__ / __` | top/bottom rhythm |
| Breakpoints | `sm __ / md __ / lg __` | from the source's media queries |
