# Phase 4 (core) — Measuring the live site with Playwright

This is the measuring tape. The rule is simple: **if you didn't read it off the
live site, you don't know it.** Screenshots tell you *roughly* what something
looks like; computed styles tell you *exactly*. Clone from the numbers.

Measure at **two breakpoints** minimum — desktop and phone — because layouts
reflow and the phone is where clones break:
- Desktop: `browser_resize` to **1440×900** (or the source's real desktop width).
- Phone: `browser_resize` to **390×844** (iPhone-class).

Adjust to the source's actual breakpoints if they differ — read them off the
site's media queries when in doubt.

## What to capture for every element

For each element in a section, read the **computed** styles (not the
stylesheet — computed values resolve inheritance, `em`/`%`, and breakpoint):

- **Box**: `background-color` / `background-image`, `padding`, `margin`,
  `width` / `max-width`, `border`, `border-radius`, `box-shadow`.
- **Layout of containers**: `display` (flex/grid), `flex-direction`,
  `justify-content`, `align-items`, `gap`, `grid-template-*`.
- **Typography**: `font-family`, `font-size`, `font-weight`, `line-height`,
  `letter-spacing`, `color`, `text-align`, `text-transform`.
- **Interactive elements** (buttons, inputs, links): the above plus hover/focus
  styling, placeholder text + color, and exact label/CTA text.

## The dump-computed-styles recipe

Use `browser_evaluate` to pull the values in one shot per element/selector,
rather than reading them by eye:

```js
() => {
  const el = document.querySelector('SELECTOR');     // a stable class/id
  if (!el) return 'not found';
  const cs = getComputedStyle(el);
  const pick = [
    'backgroundColor','backgroundImage','color',
    'paddingTop','paddingRight','paddingBottom','paddingLeft',
    'marginTop','marginRight','marginBottom','marginLeft',
    'width','maxWidth','display','flexDirection','justifyContent',
    'alignItems','gap','gridTemplateColumns',
    'fontFamily','fontSize','fontWeight','lineHeight','letterSpacing',
    'textAlign','textTransform','borderRadius','boxShadow','border',
  ];
  const out = {};
  for (const k of pick) out[k] = cs[k];
  out.rect = el.getBoundingClientRect();
  out.text = el.textContent.trim().slice(0, 120);
  return out;
}
```

Run it once at 1440 and once at 390 (resize between runs) — the values that
differ are exactly your responsive rules.

For a whole section at once, query several selectors and return an object keyed
by name. For colors, collect every distinct `backgroundColor`/`color` you see
into a palette and reuse those hex values as your tokens (record them in
[../templates/design-tokens.md](../templates/design-tokens.md)) so the same gold
is the same gold everywhere.

## Fonts

Read `font-family` off headings vs body vs special blocks — sites often use 2–3
families with specific roles. Match the family names in Tailwind
(`font-[family-name:Lato,sans-serif]`) and make sure the font files are loaded
(captured in Phase 2). A pixel-perfect layout in the wrong typeface is not a
clone.

## Turning measurements into Tailwind

Prefer arbitrary values over rounding to the nearest scale step when the design
demands it — `text-[32px]`, `bg-[#3B332A]`, `tracking-[-0.02em]`,
`gap-[10px]`, `[filter:brightness(0)_invert(1)]`. The point of measuring is to
reproduce the real numbers, not to snap them to a default theme.

Mobile-first in Tailwind: unprefixed classes are the phone; `sm:`/`md:`/`lg:`
layer on the larger breakpoints. Write the phone styles first, then add the
desktop overrides — which matches the build/verify order in the section loop.
