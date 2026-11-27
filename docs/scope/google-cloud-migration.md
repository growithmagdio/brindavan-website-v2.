# Scope: Google Cloud hosting, Google sign-in, and documents in Drive

Status: **scoped, not started**. Written 2026-10-11 and revised after Codex's review the same day. No SQL or cloud resources have been created.
Related:
- [`portal-document-sharing.md`](portal-document-sharing.md): Phase 1 sharing and versions. Its Phase 2 (Drive copy) is **superseded by Part 3 of this doc**.
- [`design/codex-drive-copy.md`](design/codex-drive-copy.md): the detailed Drive copy design. This doc keeps its reliability rules and replaces its Vercel-specific auth and scheduling.

## Why

The director wants one vendor bill, and the firm already pays Google for Workspace. Supabase is the agreed exception: it stays as the database, auth and file store. She also wants to sign in with her Google account and see the portal's documents in Google Drive.

## What changes

| Concern | Today | After |
|---|---|---|
| Website hosting | Vercel | **Cloud Run**, region `asia-southeast1` (Singapore, next to Supabase `ap-southeast-1`) |
| Custom domain and TLS | Vercel (planned) | **Global external Application Load Balancer** with a Google-managed certificate, added at DNS cutover |
| PR previews | Vercel preview per PR | Tagged revision per PR on a separate preview service, backed by a **staging** Supabase project |
| Secrets | Vercel env vars | **Secret Manager** |
| Scheduled jobs | Vercel Pro cron (planned) | **Cloud Scheduler** |
| Server errors and logs | Sentry (planned, BRI-16) | **Cloud Logging + Error Reporting**. Browser errors need a small reporting endpoint; Error Reporting doesn't capture them on its own. |
| Monitoring | Third-party uptime monitor (planned) | **Cloud Monitoring**: site uptime, Supabase health and Drive-copy freshness, emailed to the director and a backup staff member |
| Database, auth, file storage | Supabase | **Supabase, unchanged** (plus a free staging project for previews) |
| Transactional email | Resend | Resend on the free tier (no bill) |
| Staff sign-in | Magic link | **Continue with Google** (Workspace account). Magic link stays for clients. |
| Documents in Drive | Phase 2, optional | **Automatic one-way copy** into a Shared Drive |

**Billing, honestly:** Google Workspace and Google Cloud are billed on **separate Google billing accounts**, so the firm gets two Google invoices on one card, plus Supabase. That replaces Vercel Pro and the planned Sentry and uptime-monitor plans.

## Architecture

```
                         brindavanaccounts.com
Clients & staff ──HTTPS──▶ Load Balancer + managed cert
                                  │
                                  ▼
                    Cloud Run service "brindavan-web"           ┌────────────────────────────┐
                    (Next.js standalone container,             │ Supabase production        │
                     identity web-runtime@)  ────────────────▶ │ Auth · Postgres+RLS ·      │
                                                               │ Storage "portal-documents" │
                                                               └────────────▲───────────────┘
Cloud Scheduler (every 5 min) ──▶ Cloud Run job "drive-sync" ───────────────┘ claims outbox jobs,
                                  (identity drive-sync@)                      streams file bytes
                                           │
                                           ▼
                        Shared Drive "Brindavan Portal Documents"  ◀── Director & staff open in Drive

PR previews: "brindavan-web-preview" (identity preview-runtime@) ──▶ Supabase STAGING (never production)
```

There are three runtime identities, each with only the access it needs:

| Identity | Can reach | Can't reach |
|---|---|---|
| `web-runtime` (the public website) | Production Supabase | Drive |
| `drive-sync` | Production Supabase and that one Shared Drive | Anything else |
| `preview-runtime` (preview code) | Staging Supabase | Production and Drive |

## Part 1: hosting on Cloud Run

**Container**
- Set `output: "standalone"` in `next.config.mjs` and add a multi-stage `Dockerfile` (Node 22, non-root user):
  - copy `public/` and `.next/static/` into the standalone output;
  - listen on `0.0.0.0:$PORT`;
  - add a `.dockerignore` that excludes `.env*` and credentials.

  The Next docs list Docker as supporting all features (`node_modules/next/dist/docs/01-app/02-guides/self-hosting.md`).
- `NEXT_PUBLIC_*` values are inlined at build time. The deploy build gets the real values per environment; CI's build uses dummy values (`.github/workflows/ci.yml:29`), so production and preview images are built separately.
- If the app uses Server Actions, supply `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` **at build time**, a different key per environment.
- Set `deploymentId` to the git SHA. This detects version skew; it doesn't keep old assets around.

**Services**
- `brindavan-web` (production):
  - 1 vCPU, 1 GiB memory, concurrency 80, 60 s timeout;
  - min instances 1 (fewer cold starts, not zero), max 5;
  - CPU allocated during requests only;
  - a startup probe, and graceful shutdown on `SIGTERM`.
- `brindavan-web-preview`: each PR deploys with `--no-traffic --tag pr-<n>`. It runs as `preview-runtime`, uses **staging** Supabase secrets and a staging email sender, and has no Drive access. Tags are removed when the PR closes.
- Because CPU is throttled once a response is sent, don't rely on `after()` for background work. Durable work goes through the outbox and the scheduled job.
- The public site keeps **unauthenticated invocation** on. Ingress settings and IAM authentication are separate controls.

**Secrets:** each runtime gets only its own secrets, mounted from **pinned Secret Manager versions** (not `latest`). Rotating a secret means a new version plus a redeploy.

**Deploy pipeline (GitHub → Google with Workload Identity Federation, no JSON key)**
- Pre-create the services and IAM once. The workflow only deploys new revisions.
- **Production deployer:** trusted only for `brindavanIT/brindavan-website`, matched by immutable repository and owner IDs, on the `deploy` workflow for a `push` to `refs/heads/main`. It may deploy only `brindavan-web`, push only to its Artifact Registry repo, and act only as `web-runtime`.
- **Preview deployer:** may deploy only `brindavan-web-preview` and act only as `preview-runtime`. Preview deploys use the `pull_request` event, never `pull_request_target`, so untrusted PR code never runs with production permissions. Preview deploys are serialized with a concurrency group.
- Deploy the exact commit SHA that passed **both** CI jobs.

**Client IP (audit log and contact rate limit)**
`src/lib/portal-server.ts:39` takes the **first** `X-Forwarded-For` entry, which is safe on Vercel because Vercel overwrites the header. Google's load balancer **appends** instead: `[client-supplied,]client-ip,lb-ip`. Replace this with one helper that has an explicit `TRUSTED_PROXY_MODE`:
- `alb` (after go-live): use the **second-to-last** entry;
- `cloud-run-direct` (UAT on `run.app`): use only the entry Cloud Run's frontend adds.

In both modes, validate the IP syntax and never fall back to client-supplied entries. Add a test with a forged prefix. Turn on `alb` mode in the same change as the ingress restriction.

**Domain (at go-live, BRI-29)**
- Before cutover, UAT runs on the `run.app` URL.
- Before DNS cutover, provision:
  - the global external Application Load Balancer;
  - a serverless NEG pointing at `brindavan-web`;
  - a Google-managed certificate for `brindavanaccounts.com` and `www`;
  - an HTTP→HTTPS redirect.
- Then restrict production ingress to "internal and Cloud Load Balancing", so the `run.app` URL isn't a public duplicate of the site.
- **Not** Cloud Run domain mapping: Google calls it preview and "not recommended for production services" because of latency issues.
- **Not** Firebase Hosting rewrites: they forward only the `__session` cookie, which would drop Supabase's `sb-*-auth-token` cookies and break portal sign-in.
- Keep `vercel.json` and the Vercel project until the two-week rollback window ends.

**Unchanged requirement:** PR 1's signed-URL download fix in `portal-document-sharing.md` still applies. Cloud Run caps HTTP/1 request bodies at 32 MiB, and file bytes shouldn't pass through the web service anyway.

## Part 2: Continue with Google

The **"Continue with Google" button already exists** (`src/components/portal/PortalLoginForm.tsx:59`). `/auth/callback` already reads the returned tokens from the URL fragment and calls `setSession` (`src/app/auth/callback/page.tsx:75`). The implicit flow works as is, so no PKCE migration is needed.

**Setup**
1. In the Google Cloud project, create an OAuth consent screen (External, scopes `openid email profile` only) and a Web OAuth client. Its authorized redirect URI is `https://nxzbyhlpyzookevzlezu.supabase.co/auth/v1/callback`. Create a second OAuth client for the staging Supabase project.
2. Enable the Google provider in both Supabase projects, and in `[auth.external.google]` in `supabase/config.toml` for local.
3. Use exact callback URLs in each project's redirect allow list:
   - **production:** the production domain and `run.app` callback only, with **no preview URLs**, so production sessions are never handed to preview code;
   - **staging:** the preview callbacks, pinned to the real preview hostname suffix rather than a wildcard over the service hash.
4. Pass `queryParams: { prompt: "select_account" }`, so staff with several Google accounts pick the right one.

**Who gets in.** The sign-in method decides nothing; access comes from `public.users.role` and `client_id`, as today.
- **Turn off open signups** (`enable_signup = false`). Today any email or Google account creates a `role='client'` row with no client. Also set `shouldCreateUser: false` on the magic-link request.
  - Disabling signups only blocks *new* accounts. A Google sign-in still links automatically to an existing user with the same verified email, so the director signs in with Google and keeps her admin role.
  - Admin invites keep working.
- **Invite flow:** a new staff-only server action on the admin client page calls `auth.admin.inviteUserByEmail` and links the new user to the chosen `client_id`. Roles are never taken from user metadata.
- **Email confirmation stays on** in production. Supabase relies on verified emails for safe linking. Don't copy the local `enable_confirmations = false`.
- **Defence in depth:** in a new migration, add a case-insensitive check on `public.users` that `staff` and `admin` roles need an exact `@brindavanaccounts.com` email.
  - `public.users.email` is only copied on insert today, so also mirror confirmed email changes from `auth.users` and demote any privileged user whose email leaves the domain.
  - The check doesn't replace authorization. It also doesn't force staff onto Google sign-in or MFA while magic links still work.
- **Callback fix:** `src/app/auth/callback/page.tsx:63` returns early when a session already exists. It ignores the new tokens, so choosing a different Google account can silently keep the previous user signed in. Process explicit callback tokens and errors first.
- Users who are signed in but not set up already see a notice (`src/app/portal/page.tsx:24`, `:37`). No new page is needed.

## Part 3: documents in Google Drive

The principle doesn't change: **Supabase Storage stays the portal's store, and Drive gets a one-way, staff-only copy.** Clients never need a Google account, access can still be revoked, and the audit trail stays whole. Edits made in Drive don't sync back; staff upload a revised version through the portal. The Drive copy is an **editable operational copy**, not an immutable backup.

**Prerequisite (from Codex's review): the trusted write path ships first.** Today's upload inserts the document row with the user's own client (`src/app/api/documents/upload/route.ts:90`), and RLS still allows direct inserts. A trigger would copy forged rows into Drive. Two more problems:
- finalize deletes the bytes after an ambiguous insert failure (`:112`);
- delete removes the bytes before recording the deletion (`src/app/api/documents/delete/[id]/route.ts:32`).

The Drive copy therefore ships **after Phase 1 PRs 1–3** of `portal-document-sharing.md`: tombstone deletes, the schema, and service-only finalize RPCs with direct writes closed. It doesn't need to wait for Phase 1's UI.

**What Google Cloud hosting removes from the Codex Drive design:**
- no Vercel OIDC → Workload Identity Federation chain;
- no JSON key;
- no `pg_cron`/`pg_net` or Vercel Cron.

`drive-sync` is a **Cloud Run job** (one task, parallelism 1, bounded run time):
- **Starting it:** Cloud Scheduler starts it every 5 minutes by calling the Cloud Run Jobs API with an **OAuth** token from a dedicated scheduler identity. That identity holds `roles/run.invoker` on this job only.
- **Credentials:** the job gets its Drive credentials from the metadata server through `google-auth-library` and requests the `https://www.googleapis.com/auth/drive` scope explicitly.
- **Why that scope:** `drive.file` would be narrower, but it can't see the admin-created root folder or reconcile it. The real boundary is that the identity is a member of **only** this Shared Drive, with no domain-wide delegation.

Scheduler success only means a run was accepted. Runs can overlap, so the database leases decide who works on what.

**Drive layout**
```
Brindavan Portal Documents          (Shared Drive; director + staff group are members)
├── Clients
│   └── Lion City Pte Ltd (a1b2c3)
│       └── 2026
│           └── Bank statements
│               ├── Jan statement v1.pdf
│               └── Jan statement v2.pdf
└── _Removed                         (deleted in portal → moved here, trashed after retention)
```

**Data (new, in Supabase, service-only with no client or staff RLS grants)**
- `drive_copy_settings`: a single row with `enabled`, the fixed `shared_drive_id`/`root_folder_id`, and a `last_heartbeat_at` the job updates.
- `drive_folders`: the folder ID for each `(client, year, category)`, unique per key.
- `drive_copies`: one row per immutable document ID.
  - What the row holds: the desired state (`present` or `removed`), a generation counter, the **reserved Drive file ID**, the link, attempts, next attempt time, lease token and expiry, and the last error.
  - Why a separate table: it keeps Drive metadata off `documents`. Clients can `SELECT` their whole `documents` rows (`20260314131500_create_portal_schema.sql:151`), and Phase 1 makes document rows immutable.
  - Leave `documents.gdrive_*` null and `storage_provider='supabase'`, and **don't** turn on `DOCUMENT_STORAGE_PROVIDER=google_drive`.
- Service-only RPCs:
  - `claim_drive_copies` (`FOR UPDATE SKIP LOCKED` plus a lease, and reclaims expired leases);
  - `reserve_drive_file_id`;
  - `finish_drive_copy` / `fail_drive_copy`, which check the lease and generation.

**Flow**
1. Phase 1's finalize RPC inserts the `drive_copies` row **in the same transaction** as the document. Deleting a series flips every version to `removed` in that transaction too.
2. Every 5 minutes the job claims due rows. For each row it:
   - finds or creates the folders;
   - generates and **saves the Drive file ID before uploading**;
   - streams the bytes from a short-lived Supabase signed URL into a Drive resumable upload, so a retry reuses the same ID instead of creating a duplicate;
   - finishes the row.

   A `removed` row moves the file to `_Removed`.
3. Failures back off exponentially. A basic reconciliation pass compares portal and Drive once a day.
4. **Monitoring doesn't depend on the job emailing about itself.** Cloud Monitoring alerts on:
   - failed job executions;
   - a stale `last_heartbeat_at`;
   - the oldest pending copy being over 1 hour old.

## Frontend changes

| Screen | Change |
|---|---|
| `/portal/login` | Keep both options. Add the line "Brindavan staff: use Continue with Google". |
| `/portal/admin/clients/[clientId]` | **Invite user** (email → linked to this client). Staff-only Drive badge per document (*In Drive* link / *Copying…* / *Failed* + **Retry**), read through an authorized server query, never client RLS. "Open folder in Drive" button. |
| `/portal/admin` (overview) | **Drive copy card**: Off / Up to date / Copying / Delayed / Action needed, last successful sync, an "Open Shared Drive" link and a **Copy existing documents** (backfill) button (admin only). |
| Client dashboard | **No change.** Clients never see Drive. |

Deferred from the first release: a full Drive settings page with per-client opt-out, the daily CSV manifest, and a "Test connection" button. If a test button is added, it queues a diagnostic for the job instead of giving the website Drive access.

## Rollout (small PRs, each mergeable on its own)

| # | PR | Depends on | Est. |
|---|---|---|---:|
| 1 | Dockerfile, standalone output, staging Supabase, preview service, scoped deploy identities. Vercel stays production. | – | 2–3 d |
| 2 | Google sign-in config, invite-only users, invite action, staff-domain check, callback fix | – | 1.5–2 d |
| 3 | Production on Cloud Run (`run.app`) for UAT. Trusted-proxy IP helper; Error Reporting, browser error endpoint and uptime checks. | 1 | 1–1.5 d |
| – | **Phase 1 PRs 1–3** (download fix, schema, trusted finalize and tombstone delete) | – | see sharing scope |
| 4 | Drive copy backend: tables, RPCs, `drive-sync` job, scheduler, monitoring alerts | Phase 1 PRs 1–3 | 4–6 d |
| 5 | Drive admin UI: card, badges, retry, backfill | 4 | 1.5–2 d |
| 6 | Go-live (BRI-29): load balancer, certificate, DNS, ingress lock, `alb` IP mode. Retire Vercel two weeks later. | 3 | 1 d |

These are rough estimates. PRs 1–3 can start now. The director signs in with Google and the site runs on Google before Drive copying exists.

## One-time Google setup (director or Workspace admin)

1. Create the Google Cloud project `brindavan-web` under the `brindavanaccounts.com` organization, link a Cloud billing account, and set a budget alert.
2. Create the Shared Drive **Brindavan Portal Documents** and a staff group as its members.
3. Add `drive-sync@<project>.iam.gserviceaccount.com` to the Shared Drive as **Content manager**. Workspace may need a narrow external-sharing exception for it (Codex Drive design, §1 step 5).
4. Configure the OAuth consent screen and the two clients (Part 2).
5. Keep two firm-controlled admins with MFA on Google Cloud, Workspace, Supabase, GitHub and Resend.

## Rough monthly cost (verify in Google's pricing calculator)

| Item | Estimate |
|---|---|
| Cloud Run website (1 warm instance, low traffic) | roughly US$10–20 |
| Load balancer (from go-live) | about US$18 plus small per-GB processing |
| `drive-sync` job runs (every 5 min), Artifact Registry, Secret Manager, Scheduler, Logging | a few dollars |
| Supabase Pro production (separate bill) | US$25, plus egress if Drive copying pulls a lot of data |
| Supabase staging | free tier (pauses when idle, which is fine for previews) |
| Resend | free tier |

## Open decisions

1. **Google sign-in for clients too, or staff only?** Recommended: allow it for everyone. With invite-only accounts, access is decided by the users table, not the sign-in method.
2. **Retention** for `_Removed`, and Shared Drive group membership (same open questions as `portal-document-sharing.md`).
3. **Pilot timing:** if the director wants Drive before Phase 1's backend lands, the trusted finalize and delete work has to move earlier. The copy must never be built on today's write path.

Sources:
- [Cloud Run custom domains](https://docs.cloud.google.com/run/docs/mapping-custom-domains) and [Cloud Run locations](https://docs.cloud.google.com/run/docs/locations)
- [External ALB X-Forwarded-For](https://docs.cloud.google.com/load-balancing/docs/https#x-forwarded-for_header)
- [Scheduling Cloud Run jobs](https://docs.cloud.google.com/run/docs/execute/jobs-on-schedule)
- [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking)
- [Firebase Hosting `__session` cookie rule](https://firebase.google.com/docs/hosting/manage-cache)
