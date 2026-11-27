# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Project

Brindavan Accounts website — migrating from WordPress to Next.js 16 (App Router) + TypeScript + Tailwind CSS, deployed on Vercel, with a Supabase-backed client portal. The site serves an accounting/compliance firm in Singapore (brindavanaccounts.com, legal entity Brindavan Lian Meng Pte Ltd).

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — ESLint (Next.js config)
- `npm run typecheck` — `tsc --noEmit`
- `npm run test:e2e` — Playwright suite (needs local Supabase; see README "End-To-End Tests")
- `npm run test:portal:reset-local` / `test:portal:verify-local` — seed and verify local portal fixtures
- CI (`.github/workflows/ci.yml`) runs two jobs on PRs: Code Quality (lint → typecheck → build) and E2E Security (local Supabase + Playwright)

## Architecture

**Pages** (`src/app/`): App Router with server components by default. Each route exports `metadata` for SEO; `sitemap.ts` and `robots.ts` generate crawler files and `src/lib/structured-data.ts` holds JSON-LD helpers.
- Public: `/`, `/about` (+ `director`, `testimonials`, `why-us`), `/services` + `/services/[slug]` (12 services, SSG), `/resources` (+ `compliance-dates`, `downloads`, `faq`, `industries-served`, `projects-handled`), `/blog` + `/blog/[slug]`, `/contact`, `/design-system`.
- Portal: `/portal/login` (Supabase magic link) → `/auth/callback` (client-side session finalization) → `/portal` (client dashboard) and `/portal/admin` (+ `clients/[clientId]`, `audit`) for staff/admin. `src/proxy.ts` refreshes the Supabase session and redirects unauthenticated portal requests to `/portal/login?next=…`.
- API routes (`src/app/api/`): `contact` (Resend email), `documents/{upload,list,download/[id],delete/[id],request}`, `admin/{clients,audit}`.

**Content data** lives in `src/data/` (`homepage.ts`, `about.ts`, `services.ts`, `resources.ts`, `blog.ts`, `download-items.json`) with accessor helpers in `src/lib/`. Edit copy there, not inside components. Public download files live in `public/downloads/`.

**Components** are organized by domain:
- `layout/` — Nav (client: scroll state, mobile menu, services dropdown), Footer (client: hover interactions)
- `home/` — homepage sections (Hero, AboutMetrics, ServicesGrid, FAQSection, etc.)
- `about/`, `resources/` — page-specific pieces
- `portal/` — client dashboard, admin shells, document table/upload, login form
- `ui/` — reusable primitives (ScrollReveal, DotGrid)

**Portal backend**:
- `src/lib/supabase/` — browser (`client.ts`, implicit flow, no URL session detection), server, middleware, and service-role admin clients plus generated `database.types.ts`.
- `src/lib/documents/storage.ts` — provider-agnostic storage abstraction; Supabase Storage is active, Google Drive provider is stubbed for later (`DOCUMENT_STORAGE_PROVIDER`).
- `src/lib/portal*.ts` — server-side portal/admin queries.
- `supabase/migrations/` — schema, RLS policies, storage bucket; `supabase/seed.sql` + `scripts/` provide deterministic local fixtures.
- See `docs/portal-handoff.md` for auth gotchas and seeded test users.

**Animation system** (`src/hooks/`): Custom physics-based spring animation engine. `useSpring` drives all motion; `ScrollReveal` wraps it with `useScrollTrigger` for scroll-triggered reveals. `useParallax` and `useCountUp` handle parallax offsets and animated counters respectively. These use `requestAnimationFrame` directly — no animation library dependency.

**Constants** (`src/lib/constants.ts`): Brand colors (`BRAND`), contact info (`CONTACT`), services list (`SERVICES`), logo path, and `serviceSlug()` utility. Brand colors are also defined in `tailwind.config.ts` under the `brand.*` namespace. Navigation menus live in `src/lib/navigation.ts`.

## Conventions

- Interactive components must have `"use client"` — any component with event handlers, hooks, or browser APIs.
- Styling is a hybrid: Tailwind classes for static properties, inline `style={}` for dynamic/animated values and brand color references via the `BRAND` constant.
- Typography uses `clamp()` for fluid sizing; layouts use CSS Grid with `auto-fit` for responsive cards.
- `<a>` → `next/link`, `<img>` → `next/image` throughout.
- `SUPABASE_SERVICE_ROLE_KEY` and other secrets are server-only; never import `src/lib/supabase/admin.ts` from client components.
- WordPress redirect map lives in `next.config.mjs` (`redirects()`); `npm run test:redirects-seo` (see README) verifies every live WordPress URL in `scripts/fixtures/wordpress-urls.json` against a running build.

## Git & Hosting

- GitHub repo `brindavanIT/brindavan-website` is private and owned by the **brindavanIT** account (not a personal account). Commits use the repo-local identity `Praj Brindavan <it@brindavanaccounts.com>`; the repo-local git credential helper pulls the brindavanIT token from `gh`. Run `gh` commands with `GH_TOKEN=$(gh auth token -u brindavanIT)`.
- Vercel project `brindavan-website` deploys `main` to production (`*.vercel.app`) and every PR to a preview. The real domain stays on WordPress until cutover. `vercel.json` pins the framework to Next.js (the dashboard preset was "Other", which served only `public/`) and functions to `sin1`, next to the Supabase project in ap-southeast-1.
- The Vercel project belongs to the IT account's team, not the personal Vercel login. Run the CLI as `vercel --global-config ~/.config/vercel-brindavan …`.

## Linear Integration

Issues tracked in Linear (Brindavan Accounts IT workspace, project "Brindavan Website Migration"). Branch naming: `feature/BRI-{number}-description`.

## Migration Status

- Done: scaffold/design system/CI, all public pages and content, SEO basics (metadata, sitemap, robots, structured data), contact form, portal auth + client dashboard + admin/audit views, Supabase Storage documents, Playwright E2E.
- Remaining before go-live: portal hardening (BRI-31..34), Sentry (BRI-16), blog migration (BRI-26), UAT + mobile/perf audit (BRI-28), DNS cutover + Search Console (BRI-29).
- Next feature: two-way document sharing, versions and an optional Drive copy. See `docs/scope/portal-document-sharing.md`; Codex owns or reviews the backend.
- Original monolithic React component preserved at `docs/reference/brindavan-homepage-v2.jsx`.

## Framework documentation

Read version-matched Next.js documentation in `node_modules/next/dist/docs/` before framework changes. Use Node.js 22 (`.nvmrc`); the Supabase SDK requires Node.js 22 or newer.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
