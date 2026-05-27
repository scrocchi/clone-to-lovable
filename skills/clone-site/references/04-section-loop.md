# Phase 4 — The per-section loop

Repeat this for every section in the inventory. It's deliberately small and
repetitive: each pass produces one verified, committed section. Resist batching
several sections "to go faster" — that's how unmeasured approximations slip in.

## The loop

1. **Locate** the section in `_source/extracted/page.html` (by visible text or
   builder element id). Copy its structure and **verbatim** copy.

2. **Measure live** at 1440 and 390 — bg, spacing, max-width, container layout,
   typography, and every interactive element. Use the recipe in
   [03-measure.md](03-measure.md). Write the numbers down; don't hold them in
   your head.

3. **Pull assets** for this section into the app's public folder with
   descriptive names (see [01-capture.md](01-capture.md)). Grab any
   JS-loaded/CDN assets directly if they weren't in the capture.

4. **Build the component** — mobile-first. Write the phone layout with
   unprefixed Tailwind classes, then add `sm:`/`md:`/`lg:` overrides for
   desktop. Compose existing UI primitives (shadcn) rather than rewriting them.
   Wire the component into the page in the live's section order.

5. **QA both breakpoints — phone first.** This is the gate:
   - `browser_resize` to **390×844**, navigate to the local dev URL, scroll the
     full page to trigger lazy images, wait ~1s for decoding, then
     `browser_take_screenshot` (`fullPage: true`). Compare against the same
     screenshot of the live site.
   - Then repeat at **1440×900**.
   - Diff honestly: spacing, color, font, wrapping, image crop. If it's off,
     go back to step 2 — you guessed somewhere.

6. **Update the tracking table** — mark the section `done`, note any intentional
   deviation or known gap.

7. **Commit** — one small, focused commit for this section. `git pull --rebase`
   first if the branch is shared with a bot; never force-push main.

Then move to the next section.

## QA mechanics that bite people

- **Lazy images** don't render in a `fullPage` screenshot until they've entered
  the viewport. Always scroll to the bottom and back (a JS scroll loop), then
  wait for decode, *before* screenshotting — otherwise your diff is against blank
  boxes.
- **Save QA shots with `qa-*.png` / `live-*.png` names** and keep them
  gitignored, so the comparison artifacts don't pollute commits.
- **Resize, don't zoom.** Use `browser_resize` to switch breakpoints so you're
  measuring real layout, not a scaled viewport.

## Interactivity & hydration

If a section is interactive (carousel, accordion, mobile menu, form), verify it
**works after hydration**, not just that it renders. A common SSR failure mode:
the HTML looks perfect but the client bundle never executes, so every control is
dead. After building interactive sections, click things in the browser and watch
the console — a perfect-looking but inert page is a failed clone.

## When something won't match

Occasionally the source does something you can't (or shouldn't) reproduce
verbatim — a proprietary widget, a third-party embed, an A/B-tested variant.
Record it as a **known deviation** in the tracking table rather than faking it,
and flag it to the user. An honest, documented gap beats a silent wrong guess.
