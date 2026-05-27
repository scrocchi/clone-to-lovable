# Section tracking table (template)

Copy this into the project's CHANGELOG or a `CLONE.md` and keep it updated as a
living document — it's the source of truth for what's left. One row per section,
top-to-bottom in the live page's order.

| # | Section | Status | Component | Anchor (find it in capture) | Notes / known deviations |
|---|---------|--------|-----------|------------------------------|--------------------------|
| 0 | AnnouncementBar | todo | `src/components/site/PromoBar.tsx` | `.elementor-element-abc123` | Countdown resets daily |
| 0 | Header | todo | `src/components/site/Header.tsx` | `<header>` | Mobile drawer |
| 1 | Hero | todo | `src/components/sections/Hero.tsx` | text "A handcrafted..." | Bg video |
| 2 | … | todo | … | … | … |
| ∞ | Footer | todo | `src/components/site/Footer.tsx` | `<footer>` | |

**Status values:** `todo` → `in progress` → `done`.

**Notes column** is where honesty lives: record intentional deviations,
JS-loaded assets you had to fetch separately, or behavior you deferred (e.g. "a
popup the live site opens on click — not cloned yet").
