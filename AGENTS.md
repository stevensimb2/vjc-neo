# AGENTS.md — Vens Jaya Computindo (VJC)

## Brand Identity & Contact
- **Company Name:** Vens Jaya Computindo (short mark: **VJC**)
- **Business:** Indonesian security system & CCTV installation services
- **Primary Phone & WhatsApp:** `+62 851 7303 8819` (`https://wa.me/6285173038819`)
- **Logo Asset:** `/logo-vjc.png` (`public/logo-vjc.png`) — used as site icon, favicon, OpenGraph image, and admin sidebar logo.
- **Color Palette:**
  - Primary Royal Blue: `#1B0D8E`
  - Deep Slate: `#0F172A`
  - Crisp White: `#FFFFFF`
  - Accent Sky: `#0EA5E9`
  - Success Emerald: `#10B981`
- **Typography:** `Plus Jakarta Sans` via `next/font/google` (`--font-plus-jakarta-sans`).

## Required Skills
Before editing any file, read and follow all 4 skill guides below:
1. [boundary-guard.md](./.agents/skills/boundary-guard.md) — Read core schema/types/`package.json` first, respect Strict File Boundaries, never run `npm install` in Phase 1, and log to `BLOCKED.md` after 3 consecutive failures.
2. [diff-only.md](./.agents/skills/diff-only.md) — Use minimal targeted edits and keep commentary concise.
3. [prisma-safe.md](./.agents/skills/prisma-safe.md) — Never reset/drop the database; always use typed Prisma queries.
4. [seo-geo-checklist.md](./.agents/skills/seo-geo-checklist.md) — Enforce natural Bahasa Indonesia, SSR, single H1, valid JSON-LD, clean `/llms.txt`, and consistent VJC branding/contact details.

## Architecture Overview
- **Framework:** Next.js 15 (App Router, TypeScript, Tailwind CSS v4) with `src/` directory.
- **Database:** PostgreSQL via Prisma (`prisma/schema.prisma`).
- **Core Shared Modules:**
  - `src/lib/prisma.ts` — Singleton Prisma client
  - `src/lib/auth.ts` — HMAC-signed HTTP-only cookie session helpers for `/admin`
  - `src/lib/settings.ts` — Encrypted `Setting` store (AES-256-GCM via `ENCRYPTION_KEY`) with `.env` and VJC default fallbacks
  - `src/lib/telegram.ts` — `notifyTelegramLead()` and `sendTelegramTestMessage()`
  - `src/types/content.ts` — Shared interfaces (`SeoKeywordItem`, `ServiceAreaItem`, `EmailTemplateItem`)
- **Admin Shell:** `src/app/admin/(dashboard)/layout.tsx` (links: `/admin`, `/admin/leads`, `/admin/articles`, `/admin/leads-finder`, `/admin/settings`).
- **Reserved Route/Worktree Folders:**
  - `src/app/(customer)/`
  - `src/app/admin/(dashboard)/`
  - `src/app/admin/(dashboard)/leads-finder/`
  - `src/data/`
  - `scripts/`

## Parallel Worktree Rules
- All required npm packages are pre-installed at project initialization so parallel worktrees never modify `package.json`.
- Never create `src/app/admin/page.tsx` when `src/app/admin/(dashboard)/page.tsx` is used.

## graphify

This project has a knowledge graph at `graphify-out/` with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When `graphify-out/graph.json` exists, use the graph before your first grep, search, or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the `.md` need not be opened. These return a scoped subgraph, usually much smaller than `GRAPH_REPORT.md` or raw grep output.
- Dirty `graphify-out/` files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If `graphify-out/wiki/index.md` exists, use it for broad navigation instead of raw source browsing.
- Read `graphify-out/GRAPH_REPORT.md` only for broad architecture review or when `query`/`path`/`explain` do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed `graphify-out/graph.json` is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
