# clone-to-lovable

A Claude Code plugin that turns "clone this website into Lovable" into a
disciplined, repeatable process. It pixel-perfect-rebuilds an existing site —
from WordPress/Elementor, Webflow, Squarespace, Wix, Framer, or any live URL —
into a **Lovable**-managed modern web app (TanStack Start / React + Tailwind),
**one section at a time**.

It bundles the **`clone-site`** skill.

## What it actually does

The skill doesn't magically generate a site. It enforces the three disciplines
that separate a clone from a cheap imitation, which are exactly the ones easy to
skip under time pressure:

1. **Measure, don't guess** — every color/size/spacing/font comes from the live
   site's computed styles (via Playwright), not from eyeballing a screenshot.
2. **Mobile-first, verified** — build and check the phone breakpoint before
   desktop, every section.
3. **One section, one commit** — small, reviewable, bisectable progress.

It walks you through: intake → target setup → capturing the source + assets →
inventorying sections → the per-section clone loop → cross-cutting QA → ship.

## Requirements

- **Claude Code** with these MCP servers configured:
  - **Playwright MCP** — to drive and measure the live site.
  - **Lovable MCP** — the build target (project, DB, deploy).
- **git** + **gh** for commits/PRs.

## Install

### As a plugin (recommended)

```bash
# add this repo as a marketplace, then install the plugin
/plugin marketplace add scrocchi/clone-to-lovable
/plugin install clone-to-lovable@scrocchi-skills
```

Then invoke the skill explicitly with `/clone-to-lovable:clone-site`, or just
describe the task ("recreate acme.com in Lovable") and it should trigger.

To test before publishing, add the local checkout as a marketplace:

```bash
/plugin marketplace add ./path/to/clone-to-lovable
```

### As a plain personal skill (no plugin)

```bash
git clone https://github.com/scrocchi/clone-to-lovable
ln -s "$(pwd)/clone-to-lovable/skills/clone-site" ~/.claude/skills/clone-site
```

Invoke with `/clone-site`.

## Layout

```
.claude-plugin/
  plugin.json          # plugin manifest
  marketplace.json     # lets this repo act as its own marketplace
skills/
  clone-site/
    SKILL.md           # the orchestrator (phases + hard rules)
    references/        # loaded on demand
      01-capture.md    # snapshot source + pull assets (per platform)
      02-inventory.md  # section the page into a tracking table
      03-measure.md    # the Playwright measurement recipe (core)
      04-section-loop.md  # per-section build + QA loop
      05-lovable.md    # Lovable MCP: project, DB/Storage, deploy
    scripts/
      extract-assets.mjs  # download/decode referenced assets
    templates/
      section-table.md
      design-tokens.md
```

## Notes

- The skill assumes the **target is Lovable**. The **source can be anything**.
- A production deploy is treated as outward-facing — the skill asks for explicit
  confirmation before publishing.
- `extract-assets.mjs` is a pragmatic helper (regex sweep), not a full parser —
  review its output.

## License

MIT
