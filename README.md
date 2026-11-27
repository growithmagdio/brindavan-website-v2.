# brindavan-website
This repo is to create the website of Brindavan Lian Meng Pte Ltd.

## Commands

- `npm run dev`
- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Environment Variables

Copy [`.env.local.example`](/Users/prajwalsrikanth/Documents/Brindavan%20Github/brindavan-website/.env.local.example) to `.env.local` and populate the values for local development.

Required variables:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DOCUMENT_STORAGE_PROVIDER` (`supabase` by default)
- `SUPABASE_PORTAL_DOCUMENTS_BUCKET` (`portal-documents` by default)
- `RESEND_API_KEY`
- `CONTACT_EMAIL_TO`
- `CONTACT_EMAIL_FROM`

Optional until Google Drive is re-enabled for future uploads:

- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`
- `GOOGLE_SHARED_DRIVE_ID`
- `GOOGLE_DRIVE_FOLDER_ID`

Notes:

- `NEXT_PUBLIC_` variables are safe for client-side use.
- `SUPABASE_SERVICE_ROLE_KEY`, Google Drive credentials, and Resend credentials must remain server-side only.
- `GOOGLE_PRIVATE_KEY` should include literal newline characters when stored in Vercel if Google Drive uploads are enabled later.
- Supabase Auth redirect URLs should include `/auth/callback` for `localhost`, production, and preview deployments.

## Public Downloads

The canonical public download assets live in [`public/downloads`](/Users/prajwalsrikanth/Documents/Brindavan%20Github/brindavan-website/public/downloads) and the UI metadata is defined in [`src/data/download-items.json`](/Users/prajwalsrikanth/Documents/Brindavan%20Github/brindavan-website/src/data/download-items.json).

Verification:

- `npm run test:portal:downloads`

## Redirect and SEO Verification

WordPress redirects are defined only in `next.config.mjs`. The audit fixture in `scripts/fixtures/wordpress-urls.json` captures all 32 live sitemap paths and eight download links as of 2026-10-04, including the original filename spelling and case, plus the eight Document Library Pro `/document/<slug>/` pages and the `/category/consultation/` archive (added 2026-10-05).

Build and start the production app, then run the check in a second terminal:

```sh
npm run build
npm run start -- --hostname 127.0.0.1 --port 3200
```

```sh
npm run test:redirects-seo
```

Set `SEO_BASE_URL` to test another server. Optionally set `SEO_SITE_URL` to assert the expected canonical origin; otherwise the check uses the sitemap origin. This checks both trailing-slash variants, redirect destinations, DOCX content, all public-page canonicals and Open Graph defaults, sitemap coverage, and portal/auth noindex metadata and headers. It does not reset Supabase or need authenticated fixtures.

`/projects/` was a WordPress dashboard/project-manager page and redirects to `/portal`; the public portfolio remains `/resources/projects-handled`.

## Local Portal Test Data

The repo includes a deterministic local Supabase fixture set for portal testing:

- 1 admin user
- 2 staff users
- 4 client companies
- 5 client portal users
- 13 seeded document rows, including 1 deleted legacy Google-style record
- 4 document requests
- 10 audit trail rows

The shared test password is `BrindavanTest123!`.

Reset and upload the full local fixture set:

- `npm run test:portal:reset-local`

Verify the local fixture set after reset:

- `npm run test:portal:verify-local`

Expected local services:

- App: `http://127.0.0.1:3000`
- Supabase API: `http://127.0.0.1:54321`
- Supabase Studio: `http://127.0.0.1:54323`
- Inbucket: `http://127.0.0.1:54324`

Recommended smoke flow:

1. Run `npm run test:portal:reset-local`.
2. Write a local app env file with `npm run test:e2e:env`.
3. Start the app with `npm run dev`.
4. Visit `/resources/downloads` and confirm all 8 downloads resolve.
5. Sign in through `/portal/login` with one seeded client email and verify document visibility plus pending requests.
6. Sign in through `/portal/login` with a seeded staff or admin email and verify `/portal/admin`, client filters, downloads, requests, and audit history.

## End-To-End Tests

Install Chromium once for Playwright:

- `npx playwright install chromium`

Prepare local env and fixtures:

1. `npx supabase start`
2. `npm run test:portal:reset-local`
3. `npm run test:e2e:env`
4. `npm run test:portal:verify-local`

Run the suite:

- `npm run test:e2e`

The E2E suite uses password-backed seeded Supabase users to create deterministic session state through `/auth/callback`, and uses Inbucket only for a magic-link smoke on `/portal/login`.

## Agent Handoff

For the current portal/storage/auth implementation status and the next queued workstreams, see [`docs/portal-handoff.md`](/Users/prajwalsrikanth/Documents/Brindavan%20Github/brindavan-website/docs/portal-handoff.md).
