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
- **Admin Shell:** `src/app/admin/layout.tsx` (links: `/admin`, `/admin/leads`, `/admin/articles`, `/admin/leads-finder`, `/admin/settings`).
- **Reserved Route/Worktree Folders:**
  - `src/app/(customer)/`
  - `src/app/admin/(dashboard)/`
  - `src/app/admin/leads-finder/`
  - `src/data/`
  - `scripts/`

## Parallel Worktree Rules
- All required npm packages are pre-installed at project initialization so parallel worktrees never modify `package.json`.
- Never create `src/app/admin/page.tsx` when `src/app/admin/(dashboard)/page.tsx` is used.
