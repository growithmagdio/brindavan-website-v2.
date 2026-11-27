# Portal Handoff

## Current Status

The repo now includes:

- A provider-agnostic document storage abstraction with Supabase Storage as the active provider.
- Staff/admin portal surfaces under `/portal/admin`, `/portal/admin/clients/[clientId]`, and `/portal/admin/audit`.
- Stable document APIs for upload, list, download, delete, and request creation.
- Deterministic local Supabase seed data plus storage fixture upload scripts.
- Public download assets under `public/downloads` backed by real `.docx` files.

## Local Auth Notes

Portal sign-in uses Supabase magic links with a browser-handled callback at `/auth/callback`.

Important implementation details:

- `src/lib/supabase/client.ts` disables automatic URL session detection and uses `flowType: "implicit"` for the browser client.
- `src/app/auth/callback/page.tsx` finalizes the session client-side and then performs a full browser redirect into the portal.
- `supabase/config.toml` must allow local auth redirects for `http://localhost:3000/auth/callback` and `http://127.0.0.1:3000/auth/callback`.

If login behavior regresses, check these first:

- local Supabase auth redirect URLs in `supabase/config.toml`
- `NEXT_PUBLIC_SITE_URL` and local Supabase env vars
- whether the user clicked a fresh magic link generated after the latest auth-flow changes

## Local Test Workflow

Primary commands:

- `npm run test:portal:downloads`
- `npm run test:portal:reset-local`
- `npm run test:portal:verify-local`
- `npm run test:e2e:env`
- `npm run test:e2e`
- `npm run lint`
- `npm run typecheck`
- `npm run build`

Typical local flow:

1. `npx supabase start`
2. `npm run test:portal:reset-local`
3. `npm run test:e2e:env`
4. `npm run dev`
5. Test `/resources/downloads`
6. Run `npm run test:e2e`

Shared local test password:

- `BrindavanTest123!`

Example seeded users:

- `admin@local.brindavan.test`
- `sasha.staff@local.brindavan.test`
- `ryan.staff@local.brindavan.test`
- `amelia@lioncity.test`
- `finance@marinaretail.test`

### Shared local stack across git worktrees

All worktrees share one Docker stack (project id `brindavan-website`). When several agents or people work in parallel:

- Take the lock before any `supabase start/db reset`, `npm run test:portal:reset-local` or `npm run test:e2e`: `until mkdir /tmp/brindavan-supabase.lock 2>/dev/null; do sleep 30; done`, and `rmdir /tmp/brindavan-supabase.lock` when finished.
- **New worktree:** copy `supabase/.temp/{storage-migration,storage-version,gotrue-version,postgres-version,rest-version}` from the checkout that started the stack *before* any `db reset`. Without them the reset builds a storage schema the running storage-api rejects (`StorageApiError ... 42P10` on every upload). `test:portal:reset-local` warns when these pins are missing (fresh stacks such as CI do not need them).
- After pulling a Supabase CLI bump, run `npm ci` in every worktree. npm scripts use `node_modules/.bin/supabase`, so a stale worktree runs the old CLI.
- Port 3000 may be taken locally; set `PLAYWRIGHT_BASE_URL=http://127.0.0.1:<port>` and Playwright starts the dev server on that port.

## Related Linear Plan

Planning and follow-up work is tracked in Linear:

- Parent document: [Portal Backend Stress Test Plan](https://linear.app/brindavan/document/portal-backend-stress-test-plan-d1edd9c11e49)
- [BRI-31: Portal: Add large synthetic load seed pack](https://linear.app/brindavan/issue/BRI-31/portal-add-large-synthetic-load-seed-pack)
- [BRI-32: Portal: Add API stress and soak scripts](https://linear.app/brindavan/issue/BRI-32/portal-add-api-stress-and-soak-scripts)
- [BRI-33: Portal: Add RLS and auth security regression suite](https://linear.app/brindavan/issue/BRI-33/portal-add-rls-and-auth-security-regression-suite)
- [BRI-34: Portal: Add upload/download concurrency validation](https://linear.app/brindavan/issue/BRI-34/portal-add-uploaddownload-concurrency-validation)

## Scope of the Current Commit

This handoff is intended to travel with the portal/storage work, including:

- storage-provider abstraction and Supabase-backed document routes
- admin portal browsing and audit views
- local fixture seeding and verification scripts
- public download asset manifest and files
- local auth callback fixes for magic-link login

Website page work outside the portal/resources/storage scope may still exist separately in the working tree and should be reviewed independently before future commits.
