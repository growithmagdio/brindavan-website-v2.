# Scope: portal document sharing, versions, and optional Drive copy

Status: **scoped, not started**. Written 2026-10-05.
Detailed backend designs (by Codex; the source of truth for SQL, RPC contracts and tests):
- [`design/codex-document-sharing.md`](design/codex-document-sharing.md)
- [`design/codex-drive-copy.md`](design/codex-drive-copy.md)

Both designs are proposals reviewed against `origin/main` at `a3ddc94`/`819f851`. Their SQL has **not** been run. Re-verify file:line references before you rely on them, because main has moved since (#11, #12 and others).

## Goal

The director and her staff can exchange documents with clients in both directions through the client portal. The director tests this build (UAT) before it goes to real clients.

1. **Share with client:** staff upload firm-produced documents (financial statements, tax computations, signed forms) into a client's portal.
2. **Upload revised version:** staff download a client file, edit it in Excel or Word, then upload the edit as version 2. The original is kept, and history is visible.
3. **Progress the client can see:** Received → In review → Completed.
4. **Notifications:** the client gets one email digest ("New documents from Brindavan Accounts"). The email contains no filenames or attachments.
5. **Optional, Phase 2:** staff can keep a copy of every portal document in a Google Shared Drive. The copy is one-way, staff-only, and doubles as an outage fallback.

## Decisions already made

| Decision | Choice | Why |
|---|---|---|
| Client-facing document store | **Supabase Storage** (private bucket `portal-documents`) | One place for clients to look. Covers the audit trail, signed URLs and PDPA control. |
| Google Drive | **Optional, one-way, staff-only copy.** Never client-facing; Drive edits never sync back. | Staff keep working in Drive if they want, and it doubles as a backup. |
| Blog | Out of scope (on hold) | Owner's decision |
| Office editing in browser | Out of scope | Staff edit locally and re-upload as a new version |

## Decisions the director must make before UAT

1. **History visibility:** after a revision, should clients still see and download the original and the older versions? Codex recommends **yes by default**, with a per-document staff toggle `client_history_visible`.
2. **Staff access:** should every staff member see every client (as today), or only the clients assigned to them? Assignment-only changes RLS and needs separate Drive folders, and it adds about 2–3 days.
3. **Retention:** how long are removed documents kept? The Drive design proposes a 30-day `_Removed` window, but the firm needs an actual retention policy. Singapore record-keeping commonly means 5 years for accounting records.
4. **Shared Drive staff group:** who belongs to `portal-document-staff@brindavanaccounts.com`?

## Prerequisites (Phase 0, before any build)

These are owner and ops actions. Phase 1 testing on Vercel previews and production needs a live database.

- [ ] **Restore the paused production Supabase project** `brindavan-portal` (`nxzbyhlpyzookevzlezu`, ap-southeast-1) and move it to **Pro** (US$25/mo). Pro stops free-tier pausing and adds daily backups. The stray project `snduxmtggxsfplmtyfwd` (us-west-2) can be deleted.
- [ ] Apply the pending migrations to production **in order**: `20261004120000_harden_document_and_audit_insert_policies.sql`, then the PR #8 contact rate-limit migrations, once #8 is merged.
- [ ] **Vercel Pro** (US$20/mo). Hobby is for non-commercial use only, and Hobby cron runs at most once a day, which the Drive worker can't live with.
- [ ] Repoint the `supabase-mcp` server in `~/.claude.json` at `nxzbyhlpyzookevzlezu` with a valid access token. Today it targets the stray project with a rejected token.
- [ ] External uptime monitor (any free heartbeat or uptime service) that emails the director and a backup staff member. This is what tells someone the database is paused or down when the site owner isn't around.

## Phase 1: two-way sharing and versions (build for the director's UAT)

Estimate (Codex): **8–12 engineering days**, plus 1–2 days of owner UAT. Ship as small PRs. Each PR must be mergeable on its own with the new feature gated off, and must never deploy half of the write cutover.

| PR | Deliverable | Est. | Acceptance |
|---|---|---:|---|
| **1. Fixes needed first** | (a) **Downloads over ~4.5 MB fail on Vercel.** `download/[id]/route.ts` returns the whole blob through the function, so replace that with a 60 s signed attachment URL and redirect, using `Cache-Control: private, no-store`. (b) Delete becomes a soft-delete tombstone; bytes are no longer removed first. (c) Check audit and Resend errors. (d) `isDocumentCategory` uses `Object.hasOwn`. (e) Make the filename sanitizer and the path parser agree on `..`. (f) `import "server-only"` in `supabase/admin.ts`. | 1–1.5 d | A 25 MiB download works on a **Vercel preview**, not just locally. Deleted documents can't be downloaded. Regression tests are added. |
| **2. Schema** | `document_series` (head, revision, `workflow_status`, `client_history_visible`). On `documents`: `source`, `version_group_id`, `version_number` and `supersedes_document_id`. Also the `document_upload_intents` and notification outbox tables. Read RLS; backfill existing rows as `source='client'`, v1. Drop the old staff `FOR ALL` policies. Regenerate types. | 1.5–2 d | Backfill is verified on the seeded fixtures. Constraint tests reject cross-client links, cycles, forks and skipped versions. |
| **3. Transactional writes** | Service-role-only RPCs (`reserve_document_upload`, `finalize_document_upload` and the others). Staff sign/finalize with `clientId`. Idempotent finalize (replay returns 200, no longer 409). Atomic request fulfilment. Revoke direct browser writes to documents and audit. | 2–2.5 d | Client forgery tests return 403/42501. Concurrent finalizes produce exactly one row. A firm upload never fulfils a client request. |
| **4. Share UI and notifications** | Admin client page gets **Share with client** (the recipient company is shown prominently). The client dashboard gets **My uploads** and **From Brindavan** tabs. Lists are paginated. Outbox worker sends one digest per client and recipient, after a 5-minute debounce. | 1.5–2 d | 10 files shared produce 1 email. Clients see no other tenant's data. |
| **5. Revisions and progress** | **Upload revised version** on each document, with 409 `VERSION_CONFLICT` when two staff race. Progress control; reopening a completed item requires a reason. Version-history panel. Orphan-upload cleanup. Update the `docs/portal-handoff.md` runbook. | 2–4 d | All of the design's §6 security tests pass. The director completes a UAT script (below). |

**UAT script for the director (Phase 1 exit):**
1. As a test client, upload a bank statement.
2. As staff, set it to In review, download it, edit it, upload the revised version, and set it to Completed.
3. As the client, see v2 and the original, and receive one email.
4. Share a new PDF with the client and confirm it appears under "From Brindavan".
5. Have two staff members revise the same file at once. The second sees a conflict message and their file is not lost.

**Where the work splits:**
- **Codex:** backend (PRs 1–3, the outbox worker in 4, and the RPC/RLS parts of 5). The owner asked that Codex handle or consult on all backend work.
- **Claude:** admin and client UI, tests, integration and PR review.
- If Codex is out of quota, Claude implements, and Codex reviews before merge once it's available.

## Phase 2: optional Google Drive copy for staff

> **Superseded (2026-10-11):** hosting is moving to Google Cloud, so the Drive copy is now planned in [`google-cloud-migration.md`](google-cloud-migration.md) Part 3. That plan drops the Vercel OIDC/WIF and cron mechanics below and the synchronous "Save to Drive" step. The reliability rules below still apply.

The director wants this optional. Do it in two steps, and reuse the same parts in both so nothing is thrown away.

### Phase 2a: "Save to Drive" button (on demand)

Proposed by Claude; **Codex should review this in the new session** before it's built. It isn't in the Codex design.

- A staff-only button on a document saves that version into the Shared Drive under `Portal Documents/<Client> (<short id>)/<year>/<category>/<name> [series] vN.ext`.
- **Built from:**
  - WIF auth;
  - the client and folder mapping tables;
  - pre-generated Drive IDs for idempotency;
  - streaming resumable upload;
  - the `drive_copy_jobs` table.

  These are all Phase 2b parts, built first.
- **No worker or cron.** The copy runs within the request. If it fails, the button can be retried and won't create duplicates.
- **Estimate:** about 4–5 days, covering Drive design PRs 1–2 plus the button and a status badge.
- **Limitation:** not a backup. Only files staff chose to save exist in Drive.

### Phase 2b: automatic mirror (the full Codex design)

- Every finalized portal document, client or firm, is queued in a durable outbox and copied by a worker:
  - Supabase `pg_cron` + `pg_net` every 5 minutes on Hobby; Vercel Cron `*/5` on Pro.
  - `after()` speeds up the first attempt.
  - Retries use backoff, plus a circuit breaker and a daily reconciliation sweep.
- Admin controls:
  - a global switch and a per-client opt-out;
  - a backfill;
  - a health badge (Off / Up to date / Copying / Delayed / Action needed);
  - a grouped email alert after 5 consecutive failures;
  - a daily `_Portal index` manifest file in the Drive for use during an outage.
- Portal deletions move the Drive copy to `_Removed/` for the retention window, then to trash.
- **Estimate (Codex):** 10–15 days in total (6 PRs), minus about 3 days already built in 2a. PR 3 depends on Phase 1's finalize RPC and series fields.
- **Auth:** Vercel OIDC → Google Workload Identity Federation → service account `portal-drive-copy`, which is a **Content manager on one dedicated Shared Drive only**. There's no JSON key to rotate and no domain-wide delegation. The director's one-time Google setup is listed step by step in the design (§1).
- **Do not** enable `DOCUMENT_STORAGE_PROVIDER=google_drive`. The existing `src/lib/google-drive.ts` provider buffers whole files, races on folder names, and ignores the Shared Drive ID. Build a separate `DriveCopyClient` instead.

**Be honest with the owner:** the mirror is an *editable operational copy*, not an immutable backup. It only protects files that were copied successfully, staff can change copied files, and it doesn't fail over the portal automatically.

## Low-maintenance operations (so the site doesn't depend on the site owner)

- **Managed services only:** Vercel, Supabase Pro, Resend, Google Workspace. No servers to patch.
- **Accounts:** at least two firm-controlled admins with MFA on every service (Vercel, Supabase, Google Workspace, GitHub `brindavanIT`, Resend). Recovery details go in the firm's password manager.
- **Alerts go to the firm:** the external uptime monitor and the Drive-copy and notification failure alerts email the director and a backup staff member, not the site owner.
- **Runbook in plain language** in `docs/portal-handoff.md`: the 5 most likely failures and their fixes (see the Drive design §6 table) plus the Phase 1 ones (failed notification jobs, deactivating a client, restoring a deleted document).
- **Dependency updates:** monthly Dependabot PRs. CI (lint, typecheck, build, E2E security) must be green before merge.
- **Quarterly check (15 minutes):** a staff member opens a copied document in Drive without the portal and walks through re-uploading a revision. Review Shared Drive membership at the same time.

## Out of scope

Blog/CMS; in-browser Office editing; internal draft documents and approval; client-to-client sharing; malware scanning (2–4 extra days if wanted later; validating content signatures is in scope); syncing Drive edits back to the portal; making Drive the primary store.

## Linear

Create one issue per PR above in project "Brindavan Website Migration", using branch names `feature/BRI-<n>-…`. BRI-24's title still says "Google Drive integration". Update it to point here, and cancel or relink BRI-8 (Google Cloud service account) to Phase 2.
