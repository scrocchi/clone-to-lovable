# Lovable specifics (target setup, DB, deploy)

The target is always a **Lovable** project. Lovable is an AI app builder backed
by a cloud sandbox; it edits TypeScript + Tailwind + shadcn/ui and (for the
`modern` stack) TanStack Start with SSR. It also manages a Supabase-backed
"Cloud" (auth + Postgres + Storage). You drive it via the Lovable MCP
(`mcp__lovable__*`).

## Creating / choosing the project

- **New project**: `create_project` with **`tech_stack: "modern"`** for a
  marketing/SEO site (TanStack Start, SSR). Use `classic` (React + Vite SPA)
  only for app-like dashboards. Don't assume Lovable can't do TanStack — pass
  `modern`.
- **Existing repo**: edit locally and push; the repo is the source of truth.

Discover IDs with `get_me` / `list_workspaces` / `list_projects`; cache the
workspace + project id for the session. `get_project` returns `editor_url`,
`preview_url`, `latest_commit_sha` (handy to confirm Lovable synced your push).

## The golden rule: local edits, and don't fight the bot

Lovable's agent and your local edits both write to the **same `main` branch**,
and Lovable **auto-pushes and rebases**. So:
- **Default to local edits** and push; treat the repo as source of truth.
- **Always `git pull --rebase` before pushing.** Never `git push --force` main.
- If the Lovable bot keeps re-applying a pattern you removed (reverting copy,
  re-adding a component), the fix is **`set_project_knowledge`** — give the bot
  the durable rules (routing, copy style, "don't touch X") so it stops undoing
  your work. `set_*` is a full replace, so `get_project_knowledge` first and
  preserve. A correction commit war is the wrong tool.

## Database & Storage (Lovable Cloud)

Lovable Cloud is managed Supabase. Apply schema/RLS with `query_database` (raw
SQL, runs as a privileged role — good for DDL and policies). Patterns that hold
up:
- RLS: **admin-only writes** via a `has_role(auth.uid(), 'admin')`
  SECURITY DEFINER function + **public `anon` SELECT** for anything the public
  site reads. Keep a tracking `.sql` under `supabase/migrations/` even though you
  applied it via MCP.
- Storage: create a public bucket + policies via SQL; **direct deletes from
  `storage.objects` are blocked** — remove objects through the Storage API
  (an authenticated admin session), not SQL.
- The local **service-role key is intentionally absent** from `.env`. Server
  reads of public data should use the anon client + a public SELECT policy;
  admin writes go through an authenticated admin JWT, not the service role.
- Lovable owns `src/integrations/supabase/types.ts`. You can hand-add a table to
  it; Lovable reconciles on its next regen (you applied the migration to the same
  DB, so it confirms rather than conflicts).

## Deploying

`deploy_project` republishes the **production** site (from `main`). Two rules:
- Deploy **only after** your changes are on `main` (Lovable builds from main).
- A production publish is **outward-facing** — get the user's explicit OK first.
  Pushing to `main` makes Lovable's editor/preview sync automatically; a full
  publish is a separate, deliberate step.
