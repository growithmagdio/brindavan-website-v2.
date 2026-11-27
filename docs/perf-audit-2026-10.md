# Mobile + performance audit (2026-10-04)

Method: `npm run build` + `next start` on `main` (Next 16.3.8), Lighthouse via `npx lighthouse` in mobile mode (default simulated Slow 4G / 4x CPU throttling), headless Chrome, local machine. Numbers are directional: single run per page, localhost, no CDN. Re-run on a Vercel preview before sign-off.

## Lighthouse scores (mobile, after the fixes in this PR)

| Route | Perf | A11y | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` | 93 | 87 | 100 | 100 | 0.9 s | 3.2 s | 10 ms | 0 |
| `/about` | 96 | 89 | 100 | 100 | 0.8 s | 2.7 s | 10 ms | 0 |
| `/services` | 97 | 89 | 100 | 100 | 0.8 s | 2.6 s | 10 ms | 0 |
| `/services/accounting-bookkeeping` | 97 | 87 | 100 | 100 | 0.8 s | 2.6 s | 10 ms | 0 |
| `/resources/compliance-dates` | 97 | 88 | 100 | 100 | 0.8 s | 2.6 s | 10 ms | 0 |
| `/contact` | 97 | 88 | 100 | 100 | 0.8 s | 2.6 s | 10 ms | 0 |
| `/blog/singapore-the-best-country-to-incorporate-a-new-company` | 97 | 88 | 100 | 100 | 0.8 s | 2.6 s | 10 ms | 0 |

Before the fixes the same pages scored Perf 94/96/97/97/97/97/97 and A11y 87/89/89/87/88/88/88 (the home-page perf delta is run-to-run noise; the changes touch no home files). Most remaining A11y loss comes from the shared Nav/Footer (below), which this PR does not touch.

## Top issues

1. **A11y: hamburger button has no accessible name** (every page). `button.mobile-hamburger` in `Nav.tsx`.
2. **A11y: WhatsApp link contrast 1.98:1** (every page). White 13px text on `#25D366` in the Footer. (Fixed on `/contact`; Footer still affected.)
3. **A11y: heading order** (every page except `/about`, `/services`). Footer column titles are `<h4>` with no preceding `<h3>`.
4. **Perf, home: LCP 2.9-3.2 s.** LCP element is the nav logo `<img>` (`next/image`, no `priority`), and the first render-blocking request is the global CSS chunk (~155 ms). Lighthouse also flags oversized images on home: `director-jayasri.jpg` served at w=1080 for a 358 px slot (~160 KB wasted) and accreditation PNGs served at w=3840 for 134-200 px slots (~40 KB + ~27 KB wasted).
5. **Perf, all pages: ~500 KiB unused JS** reported by Lighthouse (dev-style shared chunks); worth a bundle-analyzer pass once the Sentry work lands.
6. **Content pages: LCP 2.6 s** is the hero paragraph/heading, i.e. gated by CSS + font load, not by images. Fine for now.

## Fixed in this PR (files in the public-page area)

- `/contact`: WhatsApp button background `#25D366` -> `#1A7F4B` (white text now passes 4.5:1).
- `/services`: intro paragraph `text-brand-soft` (`#7F7B92`, fails contrast) -> `text-brand-muted`.
- `/resources/compliance-dates` and `/blog/[slug]`: skipped heading levels (h1 -> h3) corrected to h2; styling unchanged since sizes are set by classes.

## Horizontal overflow at 375 px

`node scripts/check-mobile-overflow.mjs [baseUrl]` loads every URL in `/sitemap.xml` (plus `/design-system`) at 375x812 and reports `scrollWidth > clientWidth`, naming offending elements.

Result: **no horizontal overflow on any reachable route** (29 checked). The run predates PR #5; the one 404 it hit and the missing `/resources/*` + blog sitemap entries were both fixed by #5 (below).

## Resolved: `/services/audit-co-ordination` 404

At audit time `next.config.mjs` redirected the real route to a nonexistent slug. PR #5 (merged) reversed the rule (`/services/audit-coordination` → `/services/audit-co-ordination`) and `npm run test:redirects-seo` now covers it. No action needed.

## Suggested fixes outside this PR's ownership

| File | Fix |
|---|---|
| `src/components/layout/Nav.tsx` | Add `aria-label="Open menu"` (toggle with state, plus `aria-expanded`) to `button.mobile-hamburger`. |
| `src/components/layout/Nav.tsx` | Pass `priority` to the logo `next/image` (it is the LCP element on `/`). |
| `src/components/layout/Footer.tsx` | Change the WhatsApp link (`background: "#25D366"`, white 13px text) to a darker green such as `#1A7F4B`, or use dark text. |
| `src/components/layout/Footer.tsx` | Column titles `<h4>` -> `<h2>` (or `<p>` with the same styles) to fix heading order. |
| `src/components/home/*` (director/about section) | Give `director-jayasri.jpg` a correct `sizes` (e.g. `(max-width: 768px) 100vw, 360px`) so Next serves ~400-750 px instead of 1080 px. |
| `src/components/home/*` / accreditation logos | Add `sizes="200px"` (or the real slot width) to accreditation `next/image` usages; they are currently requested at w=3840. |
| `src/app/layout.tsx` / `globals.css` | Optional: inline critical CSS or reduce the global CSS chunk to shorten the render-blocking request (~155 ms). |
