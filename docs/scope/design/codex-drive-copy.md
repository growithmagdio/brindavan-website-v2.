Recommend a separate, optional Drive copy service: Supabase remains authoritative; a durable Postgres outbox feeds a resumable-upload worker; Google authentication uses Vercel OIDC → Workload Identity Federation → a dedicated service account. Use scheduled retries and reconciliation, with `after()` only as an acceleration path.

Reviewed `origin/main` through `819f851d7941582f1f69d745184de3fffc07938f` on 5 October 2026, including `CLAUDE.md` and `docs/portal-handoff.md`. All repository reads used `git show origin/main:<path>` or Git tree metadata. No branches, repository files, deployments, or Supabase resources were changed. This report is the only file written: `/tmp/codex-drive-copy-design.md`. SQL below is a proposed migration, not executed or database-tested.

**1. Google authentication and one-time setup.**

| Option | Advantages | Maintenance and risks | Decision |
|---|---|---|---|
| Service-account JSON key in Vercel environment variables | Straightforward; existing code already signs JWTs; no user consent/refresh-token flow | Long-lived private key must be protected, rotated and revoked; preview/build exposure must be controlled; some Google organizations prohibit key creation | Supported fallback, not the default |
| Vercel OIDC + Google Workload Identity Federation (WIF) + service-account impersonation | Short-lived credentials; no private key to rotate; restrict trust to this production project; available on Vercel Hobby and Pro | More initial setup; team/project renames can invalidate trust; implementation must request a Drive-scoped service-account token | Recommended for lower ongoing maintenance |
| Domain-wide delegation (DWD) | Lets a service account impersonate a Workspace user when user-context access is truly needed | Workspace super-admin authorization; potentially broad domain access; ties operation to a human/licensed user's permissions and lifecycle | Unnecessary here; do not enable |

DWD is an authorization mechanism, not a third independent credential format: it can sit behind key-based or other signing arrangements. WIF service-account impersonation does **not** mean Workspace user impersonation. Drive must see the dedicated service-account identity that belongs to the Shared Drive. A Google Cloud `cloud-platform` token alone is not a Drive authorization scope.

Service accounts have **no My Drive storage quota and cannot own files**. Upload binary originals into an organization-owned Shared Drive; sharing an ordinary My Drive folder with the service account is not an equivalent solution. Google MX records establish mail hosting, not the firm's exact Workspace edition, Shared Drive entitlement, or available pooled storage; check those once.

One-time setup for the director/Workspace administrator, with the implementer providing the setup page and the exact project values:

1. In `admin.google.com`, confirm the Workspace subscription supports Shared Drives and has enough storage. Keep two firm-controlled administrators with MFA and recovery access, so maintenance does not depend on the site owner's personal account.
2. In `drive.google.com` → **Shared drives** → **New**, create **Brindavan Portal Documents**. Add a restricted Google Group such as `portal-document-staff@brindavanaccounts.com` containing only authorized accounting staff. Give ordinary staff **Contributor** where editing is enough; give designated records staff **Content manager** if they must move files. Give the director and a backup administrator **Manager**.
3. In Google Cloud Console, under the firm's organization, create a project such as `brindavan-portal-copy`. Record its **project ID and numeric project number**. Under **APIs & Services → Library**, enable **Google Drive API**, **IAM Service Account Credentials API**, and **Security Token Service API**. Enable IAM API if prompted. Do not grant the application Project Owner/Editor or Cloud Storage roles: those do not grant Drive access.
4. Under **IAM & Admin → Service Accounts**, create `portal-drive-copy`. Leave project roles empty. Create **no JSON key** and leave domain-wide delegation disabled. Copy its full `...@....iam.gserviceaccount.com` email.
5. In the Shared Drive's **Manage members**, add that service account as **Content manager**. This is sufficient for creating, editing, moving and trashing copies without managing membership. Workspace may classify the service account as external despite the Cloud project belonging to the firm. If membership is blocked, a Workspace admin must permit the required exception under **Apps → Google Workspace → Drive and Docs → Sharing settings / Manage shared drives**. Keep the exception as narrow as the edition's controls allow; do not broadly open all company Drives. If company policy prohibits the exception, stop setup and choose a separately reviewed user-OAuth/DWD arrangement; do not silently impersonate the director.
6. As a Shared Drive manager, create a root folder **Portal Documents**. Copy the Shared Drive ID and this folder's ID from their respective browser URLs. The setup page must verify the folder's `driveId` matches the configured Shared Drive and that the service account has `canAddChildren`. Disable public/link sharing and nonmember sharing; allow only the service-account exception required above. Review whether permitted Contributors can reshare content under the firm's actual Workspace settings.
7. In the **IT team's** Vercel project, open **Settings/Security → Secure backend access with OIDC federation** and select **Team** issuer mode. Record the real team slug, project name (`brindavan-website`), team ID and project ID. Do not infer the Vercel team slug from the GitHub owner.
8. In Cloud Console → **IAM & Admin → Workload Identity Federation**, create enabled pool `vercel-portal`, then OIDC provider `vercel-production`. Issuer: `https://oidc.vercel.com/TEAM_SLUG`. Leave the JWK upload empty. For this setup choose **Allowed audiences** and enter `https://vercel.com/TEAM_SLUG`, matching Vercel's default token audience. Map `google.subject = assertion.sub`. Add the provider condition `assertion.owner_id == 'TEAM_ID' && assertion.project_id == 'PROJECT_ID' && assertion.environment == 'production'`. Substitute actual values.
9. Open the service account → **Permissions/Manage access → Grant access**. Grant **Workload Identity User** (`roles/iam.workloadIdentityUser`) on this service account to exactly:

   `principal://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/vercel-portal/subject/owner:TEAM_SLUG:project:brindavan-website:environment:production`

   Do not grant the entire pool access. This role permits the required access-token impersonation; blanket Project Owner or Service Account Token Creator grants are not needed for this path.
10. Configure **Production-only** Vercel variables: `GOOGLE_AUTH_MODE=wif`, `GCP_PROJECT_NUMBER`, `GCP_WORKLOAD_IDENTITY_POOL_ID=vercel-portal`, `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID=vercel-production`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SHARED_DRIVE_ID`, `GOOGLE_DRIVE_FOLDER_ID`, `DRIVE_COPY_ALLOWED=true`, `DRIVE_COPY_JOB_SECRET`, `CRON_SECRET`, and a firm-controlled `DRIVE_COPY_ALERT_TO`. Keep `DOCUMENT_STORAGE_PROVIDER=supabase`. Do not set `GOOGLE_PRIVATE_KEY` for WIF. Preview/development should have `DRIVE_COPY_ALLOWED=false`, no production job secret and no trust grant.
11. The implementation uses `@vercel/oidc` and `google-auth-library`, acquiring the Vercel token inside an invocation. The external-account audience is `//iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/vercel-portal/providers/vercel-production`; the token endpoint is `https://sts.googleapis.com/v1/token`; impersonation endpoint is `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/SERVICE_ACCOUNT_EMAIL:generateAccessToken`. Request a final token with the chosen Drive scope, not just `cloud-platform`. Cache briefly in server memory with expiry margin; refresh through the library. No tokens in browser storage, database rows or logs.
12. Deploy with database setting **off**. On an admin-only **Drive copy → Test connection** page, verify authentication, target drive/root, capabilities, and an explicitly labeled small test upload/read/trash cycle. Confirm an unrelated preview cannot authenticate. Enable one pilot client, then enable the wider backfill. Bookmark the Shared Drive for staff and record the setup values/runbook in the firm's password manager/admin documentation.

Scope recommendation: for this headless integration with an administrator-created root and recovery of moved/replaced folders, use `https://www.googleapis.com/auth/drive` on a service account that is a member of **only this dedicated Shared Drive**. It is a broad/restricted OAuth scope, but the service account's ACL is the resource boundary; a root-folder ID in code alone is not a security boundary. Do not grant Gmail, Directory, or DWD access.

`drive.file` is preferable where the application exclusively creates/manages its own files and folders. It does not promise unrestricted discovery/adoption of arbitrary existing items merely because their parent folder or Shared Drive is accessible. A narrower implementation can use an app-created root and `drive.file`, but must prove root access, folder recovery, listing and moves in a real integration test before choosing it. Do not combine a narrow token with a broad all-Drive reconciliation design and assume it will work. Also, OAuth scope selection alone does not prevent a compromised WIF-enabled service account from requesting another scope; restricted membership and no DWD remain essential. Review Google's applicable internal/service-account exceptions before interpreting public OAuth verification requirements as applying unchanged to this private integration.

If WIF is operationally blocked, the fallback is **Service Accounts → Keys → Add key → Create new key → JSON**, with only `client_email` and `private_key` copied into Production-only Vercel variables, using the existing newline normalization. Store the JSON in the firm's password manager, remove loose downloaded copies, record the key ID, and rotate by adding a new key, deploying/testing, then deleting the old key. Do not weaken organization key policies merely for convenience.

**2. Triggering, retries and transfer reliability.**

| Mechanism | Appropriate use | Limitation |
|---|---|---|
| Next.js `after()` in finalize | Try the newly committed job immediately after returning upload success | Not durable delivery; shares the invocation's time budget; crashes/timeouts need scheduled recovery |
| Vercel Cron on Hobby | One daily independent reconciliation wake-up | At most once daily per job, with up to roughly an hour's timing variation; inadequate alone for timely retries/backfills |
| Vercel Cron on Pro | Recommended long-term worker wake-up every five minutes | Invocation can fail or overlap; still needs DB claims, retries and reconciliation |
| Vercel Queues, currently beta | Optional later accelerator, carrying only document/job IDs | At-least-once delivery still needs idempotency; DB insert plus publish is not atomic; beta adds another operational dependency |
| Supabase Database Webhooks | Optional low-latency wake-up after committed rows | Treat webhook delivery as a hint; do not make it the only recovery path or assume durable automatic retries |
| Supabase `pg_cron` + `pg_net` → Vercel | Recommended transitional five-minute wake-up while on Hobby | Scheduler stops if the database is paused/down; HTTP completion is distinct from successful SQL scheduling |

Initial deployment: `after()` attempts one job; Supabase Cron calls a protected Vercel worker every five minutes; one daily Vercel Cron starts/checks reconciliation. Use Supabase Vault for the job secret and fixed production URL, read them from the scheduled SQL using `net.http_post`, and inspect HTTP response status as well as `cron.job_run_details`. Do not put a service-role key in the webhook body. The HTTP request contains no document bytes. Bound its timeout and record worker health in the worker itself, rather than treating the scheduler's successful enqueue as completion.

On **Vercel Pro**, replace the Supabase wake-up with `*/5 * * * *` Vercel Cron and remove the redundant five-minute Supabase schedule. Keep the same worker and outbox. A daily full sweep can be selected by persisted `last_reconcile_completed_at` within the five-minute route. Pro permits per-minute cron if a tighter target becomes necessary. This is also a commercial firm website: Vercel's Hobby plan is for personal, non-commercial use, so budget Pro for production rather than treating Hobby as the long-term operating plan.

On **Supabase Pro**, gain production capacity, avoidance of Free-plan inactivity pausing, and daily database backups; PITR is a separate availability/cost decision. Cron is not a reason by itself to upgrade. Database backups cover Storage metadata, **not the object bytes**. None of these upgrades removes the need for a separate copy and recovery test.

Use Node.js 22 and a Node route in the deployment's Singapore region. With Fluid Compute, current documented Hobby maximum is 300 seconds; Pro normally permits up to 800 seconds. Verify the project's actual runtime settings; older non-Fluid limits differ. Set worker `maxDuration=300`, stop voluntarily after about 240 seconds, and do not depend on beta extended durations. Current `origin/main:vercel.json` already pins `framework=nextjs` and `regions=[sin1]`; preserve those settings when adding cron configuration. The main reference advanced during this read-only review; its portal code and migration files were unchanged, and the updated CLAUDE/configuration were rechecked.

Durable sequence:

1. After server-side storage and authorization checks, commit the `documents` row, its outbox row and upload audit event in **one database transaction** through a service-role-only finalize RPC. Two consecutive Supabase REST inserts are not a transaction. With copying off, create a `skipped` row, retaining an inventory that can be activated later. Do not call Google inside the transaction.
2. The finalize RPC must incorporate the sharing/versioning branch's validated target client, `source`, immutable revision ID, series ID and version number. Repeated finalize returns the existing document/result. Supabase upload success must not depend on Google availability. Restrict direct document inserts once this server-authoritative finalize path exists; otherwise clients can bypass metadata validation/outbox creation through PostgREST.
3. Register `after()` only after commit, before unrelated email work. It processes at most the committed job through the same claim/worker implementation. Scheduled invocations drain due jobs using `FOR UPDATE SKIP LOCKED`, durable lease tokens and time limits. Start with one transfer per invocation, plus a small bounded batch when fast; use short database transactions, never a database lock held throughout an HTTP upload.
4. Before any Drive mutation recheck the global environment gate, database setting, per-client opt-out, current document/tombstone, source object reference and lease. The global toggle stops new external operations; already in-flight requests may finish. Record and reconcile that race. Opt-out stops new copies, but does not cancel removal/retention of copies already held.
5. Persist **pre-generated Drive IDs** before creating files or folders: `files.generateIds`, then insert/update the mapping with a compare-and-set. If two workers reserve different IDs, only the winning persisted ID may be used. Create using that exact ID. Store `appProperties` including installation ID, document UUID, client UUID, series UUID, version number and source version. Google documents safe retries with pre-generated IDs: an already-created file returns 409 instead of a duplicate. This applies to binary originals and folders; do not convert uploads into Google Docs formats.
6. After a timeout or 409, `files.get` the reserved ID and validate identity, parent/drive, size and initial-copy checksum/completion before acknowledging success. Do not treat every 409 as success or simply search by filename. A reserved ID and `appProperties` lookup resolve ambiguity; a name search is not an idempotency mechanism. A confirmed previously completed copy must never be overwritten because staff edited it. If the reserved ID exists but the bytes differ and completion cannot be established, block for investigation rather than overwriting or allocating another ID.
7. Completion updates use `WHERE document_id = ... AND lease_token = ... AND desired_revision = ...`. A worker with an expired/replaced lease cannot mark a changed job complete. Delete/retention changes increment `desired_revision`; if a copy finishes during a deletion race, the same known Drive ID is moved/trashed on the next pass. Persist the ID before starting, so that crash is recoverable.
8. Retry network failures, 429, retryable 403 rate limits and 5xx with jittered backoff: approximately 1, 5, 15, 60 minutes, then 6 hours, capped at 24 hours; honor `Retry-After`. A five-minute scheduler makes shorter delays eligible at its next tick. Store attempts, consecutive failures and `next_attempt_at`; never sleep a Function to wait for the next retry.
9. Permission/configuration/storage-full errors become `blocked` with an actionable code. A connection-wide circuit breaker performs sparse health probes (initially 15 minutes, then hourly) instead of failing every pending document. On recovery, requeue blocked connection-related jobs automatically. A missing Supabase source remains a document-specific incident; never claim a successful backup or keep hammering it. Retry transient failures indefinitely at the capped rate; require intervention for verified permanent loss.
10. Reconcile daily using persisted keyset cursors: find eligible documents without jobs, reactivate skipped rows when enabled, recover expired leases, verify mapped file/folder existence, align deleted rows, process retention, and check client names. Paginate both databases and Drive listings; never rely on default row caps. Each run advances a bounded page and subsequent ticks continue until a complete sweep finishes. Update the completed timestamp only when all phases finish.

For Shared Drive calls use `supportsAllDrives=true`; for scoped searches/listing use `corpora=drive`, the configured `driveId`, `includeItemsFromAllDrives=true`, appropriate parent/app-property predicates and every `nextPageToken`. Verify cached IDs belong to that drive and the expected managed hierarchy. Persist the configured drive/root identity with the installation setup record or deployment configuration history; changing either requires an explicit migration/repair plan, not automatic creation of a second tree. A 404 may mean lost permission, not deletion: probe root access before diagnosing a missing item. Do not allocate a replacement ID while existence is ambiguous. Restore an accessible trashed item where appropriate; permanent replacement requires an audited repair after confirmed absence. Never recursively delete unknown staff-created files.

Streaming details:

- The portal's “25 MB” is actually **25 MiB = 26,214,400 bytes** (`src/lib/portal.ts:3`). Enforce that exact bound against source metadata and counted streamed bytes; reject excess, truncation, or source-version mismatch.
- Use an authenticated server-to-server Supabase Storage HTTP read with a `ReadableStream`, or a short-lived signed GET kept server-side. Reuse the provider's client-prefix/bucket authorization validation. The current SDK `.download()` returns a Blob and buffers the file, so add a dedicated streaming source method for the copier.
- Initiate `files.create?uploadType=resumable&supportsAllDrives=true` with the pre-reserved ID, metadata, `X-Upload-Content-Type` and exact `X-Upload-Content-Length`. Upload bounded 1–4 MiB chunks, multiples of 256 KiB except the last, with correct `Content-Range` and byte counts. This limits memory; no full-file `Buffer.concat`, browser relay, or file payload through the worker request/response.
- Persist the session URI in a **service-role-only** table; it is sensitive and must not appear in the staff-readable job table. On restart probe the session using a zero-length PUT and `Content-Range: bytes */TOTAL`; use Drive's acknowledged `Range`, not the last locally sent offset. Resume Supabase reads with HTTP Range after validating 206/Content-Range; if unsupported, stream and discard the prefix with the same byte/version checks.
- Refresh credentials on expiry. On expired resumable session (normally about a week), reconcile the reserved file ID before opening another session using the same ID. For a lost session-creation response, probe/reconcile the ID before repeating. Abort at the worker deadline, save progress and release/retry. Keep source content immutable; every revised portal upload gets a new source object and document UUID.
- Compute/store an original-copy checksum and verify Drive's binary-file checksum/size on initial completion. A resumed hash must cover the whole source (a separate streaming hash pass is acceptable at 25 MiB); do not compare a suffix-only hash. Once confirmed copied, later Drive content changes are staff work: never overwrite them or sync them back.

**3. Exact proposed persistence migration.**

The following migration targets the reviewed main schema and deliberately does not change business-status enums or assume unmerged versioning columns. Snapshot fields have an explicit integration contract: existing documents use `source='client'`, `series_id=document.id`, `version_number=1`; the sharing/versioning finalize RPC supplies the real values later. Keep the legacy `documents.gdrive_*` and `clients.gdrive_folder_id` unused for copies because clients can select their own underlying rows. Do not expose copy metadata there.

This is the additive schema/RLS/claim migration; scheduling secrets and installation destination IDs remain in server configuration, outside staff-readable settings. The atomic finalize and deletion RPCs are implementation work described above; enabling the integration before those paths and reconciliation exist is not safe. Application writes to every new table are service-role-only; staff/admin receive read access, and clients receive no visible rows. Sensitive upload-session state has no staff read policy. Global/per-client setting changes go through an admin-authorized server route, not direct browser database writes.

```sql
begin;

create table public.drive_copy_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  installation_id uuid not null default extensions.gen_random_uuid(),
  removed_retention_days integer not null default 30
    check (removed_retention_days between 1 and 3650),
  alert_after_failures integer not null default 5
    check (alert_after_failures between 1 and 100),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.users(id) on delete set null
);
insert into public.drive_copy_settings(singleton) values (true);

create table public.drive_copy_client_settings (
  client_id uuid primary key references public.clients(id) on delete restrict,
  opted_out boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.users(id) on delete set null
);

-- IDs below are RESERVED before the corresponding Google create request.
create table public.drive_copy_client_folders (
  client_id uuid primary key references public.clients(id) on delete restrict,
  short_id text not null unique,
  drive_folder_id text not null unique,
  desired_name text not null,
  applied_name text,
  ready_at timestamptz,
  last_verified_at timestamptz,
  last_error text,
  updated_at timestamptz not null default now()
);

-- Keys such as '2026', '2026/tax_documents', '_Removed',
-- and '_Removed/2026/tax_documents'; client root is in the table above.
create table public.drive_copy_folders (
  client_id uuid not null references public.clients(id) on delete restrict,
  folder_key text not null,
  drive_folder_id text not null unique,
  parent_drive_folder_id text not null,
  desired_name text not null,
  applied_name text,
  ready_at timestamptz,
  last_verified_at timestamptz,
  last_error text,
  updated_at timestamptz not null default now(),
  primary key (client_id, folder_key)
);

-- No FK to documents: a durable tombstone must survive document deletion.
-- RESTRICT on client deletion preserves the retention/cleanup inventory.
create table public.drive_copy_jobs (
  document_id uuid primary key,
  client_id uuid not null references public.clients(id) on delete restrict,
  source text not null check (source in ('client', 'firm')),
  series_id uuid not null,
  version_number integer not null check (version_number > 0),
  original_filename text not null,
  document_year integer not null,
  category public.document_category not null,
  storage_bucket text not null,
  storage_path text not null,
  storage_object_version text,
  file_size bigint not null check (file_size between 1 and 26214400),
  mime_type text not null,
  desired_state text not null default 'present'
    check (desired_state in ('present', 'removed', 'purged')),
  desired_revision bigint not null default 1 check (desired_revision > 0),
  status text not null default 'pending' check (status in (
    'pending', 'copying', 'retry', 'synced', 'blocked',
    'skipped', 'removed', 'purged'
  )),
  skip_reason text,
  attempts integer not null default 0 check (attempts >= 0),
  consecutive_failures integer not null default 0 check (consecutive_failures >= 0),
  next_attempt_at timestamptz not null default now(),
  last_attempt_at timestamptz,
  last_error_code text,
  last_error text,
  lease_token uuid,
  lease_expires_at timestamptz,
  drive_file_id text unique,
  drive_folder_id text,
  drive_filename text,
  original_md5 text,
  copied_at timestamptz,
  last_verified_at timestamptz,
  deleted_at timestamptz,
  removed_at timestamptz,
  purge_after timestamptz,
  purged_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((lease_token is null) = (lease_expires_at is null))
);
create index drive_copy_jobs_due on public.drive_copy_jobs(next_attempt_at)
  where status in ('pending', 'retry');
create index drive_copy_jobs_expired on public.drive_copy_jobs(lease_expires_at)
  where status = 'copying';
create index drive_copy_jobs_client on public.drive_copy_jobs(client_id, status);
create index drive_copy_jobs_retention on public.drive_copy_jobs(purge_after)
  where desired_state = 'removed';
create index drive_copy_jobs_series on public.drive_copy_jobs(series_id, version_number);

-- A resumable URI is a bearer-like secret. Never select this into staff DTOs.
create table public.drive_copy_sessions (
  document_id uuid primary key references public.drive_copy_jobs(document_id)
    on delete cascade,
  session_uri text not null,
  bytes_confirmed bigint not null default 0
    check (bytes_confirmed between 0 and 26214400),
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.drive_copy_runtime (
  singleton boolean primary key default true check (singleton),
  last_worker_started_at timestamptz,
  last_worker_completed_at timestamptz,
  last_copy_succeeded_at timestamptz,
  last_connection_ok_at timestamptz,
  connection_failures integer not null default 0 check (connection_failures >= 0),
  connection_error_code text,
  connection_error text,
  circuit_until timestamptz,
  reconcile_cursor jsonb not null default '{}'::jsonb,
  last_reconcile_started_at timestamptz,
  last_reconcile_completed_at timestamptz,
  reconcile_lease_token uuid,
  reconcile_lease_expires_at timestamptz,
  manifest_drive_file_id text unique,
  last_manifest_at timestamptz,
  updated_at timestamptz not null default now(),
  check ((reconcile_lease_token is null) = (reconcile_lease_expires_at is null))
);
insert into public.drive_copy_runtime(singleton) values (true);

-- One incident row per normalized problem class/client, not per retry.
create table public.drive_copy_alerts (
  incident_key text primary key,
  opened_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_sent_at timestamptz,
  resolved_at timestamptz,
  send_id uuid,
  send_started_at timestamptz,
  last_email_error text,
  updated_at timestamptz not null default now()
);

-- Separate system audit avoids inventing a human actor for a cron job.
create table public.drive_copy_events (
  id uuid primary key default extensions.gen_random_uuid(),
  event_key text not null unique,
  action text not null check (action in (
    'settings_changed', 'client_opt_out_changed', 'queued', 'copied',
    'copy_failed', 'retry_requested', 'folder_renamed', 'removed',
    'purged', 'repaired', 'connection_failed', 'connection_restored',
    'alert_sent', 'backfill_started', 'backfill_completed'
  )),
  document_id uuid,
  client_id uuid,
  actor_user_id uuid references public.users(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index drive_copy_events_created on public.drive_copy_events(created_at desc);
create index drive_copy_events_document on public.drive_copy_events(document_id);

-- No SECURITY DEFINER helper that exposes secrets or accepts client writes.
-- get_user_role() is the existing, server-maintained role helper on main.
do $$
declare t text;
begin
  foreach t in array array[
    'drive_copy_settings', 'drive_copy_client_settings',
    'drive_copy_client_folders', 'drive_copy_folders', 'drive_copy_jobs',
    'drive_copy_runtime', 'drive_copy_alerts', 'drive_copy_events'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
    execute format('grant select on table public.%I to authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
    execute format(
      'create policy staff_read on public.%I for select to authenticated '
      || 'using ((select public.get_user_role()) in (''staff'', ''admin''))', t
    );
    if t <> 'drive_copy_events' then
      execute format(
        'create trigger set_updated_at before update on public.%I '
        || 'for each row execute function public.update_updated_at()', t
      );
    end if;
  end loop;
end $$;

alter table public.drive_copy_sessions enable row level security;
revoke all on table public.drive_copy_sessions from public, anon, authenticated;
grant select, insert, update, delete on table public.drive_copy_sessions to service_role;
create trigger set_updated_at before update on public.drive_copy_sessions
  for each row execute function public.update_updated_at();

-- Audit entries are append-only to application roles.
revoke update, delete on table public.drive_copy_events from service_role;

create function public.drive_copy_claim(p_limit integer default 1)
returns setof public.drive_copy_jobs
language sql
security invoker
set search_path = ''
as $$
  with candidates as (
    select j.document_id
    from public.drive_copy_jobs j
    cross join public.drive_copy_settings s
    cross join public.drive_copy_runtime r
    left join public.drive_copy_client_settings c on c.client_id = j.client_id
    where s.singleton and s.enabled and r.singleton
      and (r.circuit_until is null or r.circuit_until <= now())
      and (j.desired_state <> 'present' or not coalesce(c.opted_out, false))
      and (
        (j.status in ('pending', 'retry') and j.next_attempt_at <= now())
        or (j.status = 'copying' and j.lease_expires_at <= now())
      )
    order by j.next_attempt_at, j.created_at, j.document_id
    limit greatest(1, least(coalesce(p_limit, 1), 10))
    for update of j skip locked
  )
  update public.drive_copy_jobs j
  set status = 'copying',
      attempts = j.attempts + 1,
      last_attempt_at = now(),
      lease_token = extensions.gen_random_uuid(),
      lease_expires_at = now() + interval '6 minutes'
  from candidates c
  where j.document_id = c.document_id
  returning j.*;
$$;
revoke all on function public.drive_copy_claim(integer) from public, anon, authenticated;
grant execute on function public.drive_copy_claim(integer) to service_role;

commit;
```

The worker must additionally enforce the environment gate; SQL cannot know Vercel's environment. `service_role` has Supabase's RLS bypass, so the explicit privileges and server authentication matter. Database owners remain administrative authorities; this is not a claim to prevent a database administrator from changing data.

The service-role finalize RPC validates/persists the source snapshot and calls an internal enqueue routine in its own transaction. Its execute grant must be revoked from `PUBLIC`, `anon` and `authenticated`. The web route performs user/client authorization before invoking it. Do the same for deletion/toggle mutations plus their audit entries. Do not ship an unrestricted SECURITY DEFINER RPC that lets arbitrary users enqueue any document.

For a copied/deleted document, preserve the job tombstone even if the document row later disappears. Intentionally blocking hard deletion of a client until its copy inventory is resolved is safer than cascading away cleanup obligations. After an approved purge/retention workflow, a separate privileged maintenance path may remove/redact retained mappings. The event table remains append-only to application roles; regulated retention disposal of events is a database-administration process.

No unique `(series_id, version_number)` constraint is imposed here: the versioning feature owns that invariant on authoritative documents. Drive identity is the full document UUID. The copier should flag inconsistent series metadata rather than silently renumber versions.

**4. Staff behavior, lifecycle and failure visibility.**

- **Layout:** `Portal Documents/<Client name> (<short id>)/<year>/<category>/<filename>`. Use a persisted client short ID initially derived from 12 hexadecimal UUID characters; the unique constraint detects collisions, and the loser receives a longer stable suffix. Sanitize names, keep readable category labels, and use stable category keys in the cache. Never merge folders by company name.
- **Rename:** the client UUID/mapping is permanent. Reconciliation updates the same root folder's name to the current company name plus the same short ID; all descendants stay put. A failed rename retries without moving/copying every file. Folder names are portal-managed; tell staff not to reorganize the managed hierarchy. If staff move an individual copied file within the dedicated drive, preserve its content and flag location drift rather than silently replacing it.
- **Versions:** preserve every finalized revision as a separate binary file, e.g. `Annual accounts [a13f90c21b44] v2.pdf`, with the suffix before the extension. The stable suffix identifies the series; use the full document UUID in metadata and retain uniqueness in the database. For existing rows, v1's series is its document ID. Two unrelated files named `accounts.pdf` must remain distinct. Never overwrite v1 with v2 or derive v2 from directory contents. Staff upload their edited file through the portal to create the next revision.
- **Source/status:** enqueue client uploads and firm-shared uploads equally. Copy only finalized, portal-visible firm releases if draft rows are introduced. `received → in review → completed` is a business workflow, independent of copy status; status changes must not trigger another byte upload. Archived historical revisions remain copies unless explicitly deleted/retention-expired. Future source/version names are an integration contract, not claims that those columns already exist on main.
- **Delete:** recommend moving an existing copy to `<client>/_Removed/<year>/<category>/...` for a default **30-day recovery window**, then trashing it through the service account. This prevents accidental portal deletion from immediately eliminating the outage copy and preserves staff edits during the recovery window. Label the UI action as **Removed from portal; retained in Drive until DATE**. The director/DPO must set the firm's actual retention policy; 30 days is a proposed operational window, not a statutory accounting-retention rule.
- **Trash/purge:** Google trash is not immediate permanent erasure; normally its own trash retention applies, and Vault/holds may retain data longer. Here `desired_state='purged'` / `status='purged'` means removed from the active managed copy and moved to trash, not certified physical erasure. Record that explicitly in the audit metadata and show **Trashed in Drive** in UI. A PDPA erasure request requires an explicit records-admin workflow across Supabase, Drive trash, Workspace/Vault and other backups; the worker must not claim legal erasure or override a hold. Grant permanent-delete authority only if that separately approved workflow requires it.
- **Delete before copy:** cancel the upload intent; record removed/skipped without trying to reconstruct an already-deleted source. If the file was never successfully copied, it is unavailable during a Supabase outage—show that fact. If an upload may have completed before crashing, reconcile its reserved Drive ID and remove that file. Change the portal delete path to commit a tombstone and Drive intent first, then perform retryable Supabase object removal. This does not make the two services transactional.
- **Toggles:** global off pauses all Drive writes and leaves existing copies in place; show overdue retention work while paused. Per-client opt-out stops new/backfill copies and retains existing copies under the same deletion/retention rules. A separate admin action is needed to remove historical copies. On re-enable, reconcile missed documents automatically. Neither toggle changes client portal behavior.
- **Backfill:** enabling creates/requeues jobs for all retained, eligible Supabase-backed documents, including historical revisions and firm releases. Use keyset pagination and conflict-safe inserts on `document_id`, interleave new uploads with older backfill work, and display completed/remaining/blocked counts. Skip deleted documents and opted-out clients; report unsupported legacy Drive-primary rows or invalid source metadata explicitly. Re-enabling resumes the same IDs; never recreate copied files merely to rerun a backfill.

Add a staff-visible badge on the admin page: **Drive copy: Off / Up to date / Copying N / Delayed N / Action needed N**. “Up to date” requires recent worker/reconciliation health and no outstanding eligible jobs; a zero-length queue alone is insufficient. Add per-document status, last successful copy time, safe error text, and **Open staff copy in Drive** only in authenticated staff/admin views. The client portal receives no Drive status, IDs, links or credentials.

Admin controls: global toggle, per-client opt-out, **Test connection**, **Retry due jobs**, **Start/resume backfill**, and an incident list. Staff can view; restrict settings/repair to admin. A retry button requeues existing identities and must be rate-limited, not create a new Drive file.

Email after **five consecutive failures** of a job or connection probe. Show failure badges from the first failure. Group credential/access failures into one connection incident; send a digest to the firm-controlled operations address, at most once per 24 hours while unresolved, plus one recovery notification. Persist incident state, an email send UUID and provider idempotency key; mark sent only after checking Resend's returned error/result. Persist/retry email failures too. Use the same send ID after a lost email response within the provider's idempotency window; outside that window avoid repeated uncertain sends and flag delivery uncertainty in the admin page. Keep document contents, signed URLs and raw provider error bodies out of email.

**5. PDPA, access and audit.**

Shared Drive membership should match the firm's staff authorization policy. Main currently permits all staff to see all clients; if staff should only see assigned clients, both portal RLS and Drive separation must change. Ordinary parent Shared Drive membership is broad/inherited; a folder name is not client segregation. Use separate drives or a deliberately designed restricted-access model where necessary.

Use firm accounts with MFA, a reviewed staff group, prompt offboarding and no client membership. Avoid personal Google Drives and public links. Review Workspace's data processing terms, data-region options for the actual edition, overseas-transfer arrangements and the firm's privacy notice; Singapore Vercel/Supabase regions do not establish that Google Drive data stays in Singapore.

All credentials, Supabase service-role access and resumable session URIs stay server-side. Worker endpoints require dedicated bearer secrets and reject requests when a secret is missing; an absent environment variable must never make `Bearer undefined` valid. Do not trust `User-Agent: vercel-cron` as authentication. Staff mutations require a verified session, admin role, origin/CSRF protection appropriate to cookie authentication, and server-side validation. Fixed destination IDs and validated source paths prevent a user from choosing a different Drive or asking the worker to fetch arbitrary URLs.

Add `server-only` modules and sanitize logged errors into codes such as `drive_access_revoked`, `drive_storage_full`, `source_missing` and `worker_timeout`. Do not log auth headers, private keys, signed URLs, session URIs or file contents. A service account's Google access does not replace portal authorization.

Record settings/opt-out changes, enqueue/copy completion, significant failure transitions, manual retries, folder renames, removals/trashing, repairs, connection restoration and backfill start/end. Include document/client IDs, source version, attempt, result, correlation ID and the actual human actor for manual actions. Automated events have a null actor plus `actor_kind='system'` metadata; do not impersonate the uploader in audit logs. Use deterministic `event_key` values to avoid duplicate success events. Expose this new system audit alongside the existing admin audit view. Google Workspace Drive audit logs cover staff's direct Drive edits; the portal cannot reliably audit those actions itself.

**6. Low-maintenance operations and outage use.**

Implement authenticated `GET /api/internal/drive-copy/health`, returning `Cache-Control: no-store`, a small response and bounded timeouts. Return 200 with `state='disabled'` when deliberately off; 503 for enabled-but-unhealthy; distinguish `disabled`, `healthy`, `degraded` and `unavailable`. Include worker age, oldest pending age, queue/blocked counts, completed sweep age, connection probe result and manifest age. An empty queue with no recent worker heartbeat is degraded. The health endpoint must not manufacture a worker heartbeat or upload a test file on every request.

A staff-facing admin endpoint can expose the same redacted summary after role checks. External monitoring uses its own read-only health secret, not the worker or service-role key. No public diagnostic endpoint with client names or Drive IDs. A manual connection test may do a clearly identified synthetic write/trash check; routine health uses cached recent probes plus bounded auth/root checks.

Monitor five things: worker completion every 5–10 minutes, oldest eligible job under 15 minutes in normal conditions, no unexplained blocked jobs, a fully completed sweep within 26 hours, and successful incident email delivery. Also track Supabase egress/quotas, Google storage/API limits, function timeouts and error rates. The five-minute target is an operational objective, not an outage guarantee. Backfill must report its longer expected completion time.

Use an external uptime/heartbeat monitor emailing the director and a backup staff member. This independently detects a paused/down Supabase database, broken cron configuration, disabled worker, or failed Resend path. Internal alerts cannot report reliably when their own database/worker is unavailable. Do not rely on staff opening the admin page or the site owner checking logs.

Publish a small, staff-only `_Portal index` manifest into the same Shared Drive after each completed daily sweep, using a stable preallocated Drive file ID. Include export time, document/client IDs, original names, year/category, series/version, copy result/time and portal deletion state; exclude credentials and unnecessary personal data. Mark it as a dated snapshot, not live truth. Staff use the bookmarked drive and manifest directly during a Supabase outage without a portal login. Preserve the last good manifest if regeneration fails.

This is an **editable operational copy**, not an immutable backup. It only protects successfully copied documents; uncopied uploads remain exposed to a Supabase outage, staff can alter copied originals, and Google account failures are a separate risk. Keep every portal revision as its own Drive file, document that limitation, and consider a separate immutable backup if original-byte recovery is required. Do not promise automatic portal failover or automatic restoration from staff-edited Drive content. During an outage staff can work in Drive, then explicitly upload revised versions when the portal returns.

| Likely failure | How staff/director notices | Plain-language recovery |
|---|---|---|
| Service account removed or sharing policy changed | Red **Drive access revoked** badge; grouped email after five probes | Shared Drive → Manage members: restore the recorded service account as Content manager; ask Workspace admin to restore the documented sharing exception; click Test connection. Jobs resume automatically. |
| Workspace storage full or API rate limited | **Drive storage full** or **Google temporarily busy**, delayed count grows | For storage, ask Workspace admin to review pooled usage and purchase/allocate capacity or remove unrelated expired material under policy. For throttling, wait for automatic backoff; do not repeatedly press Retry. |
| Vercel identity/configuration changed, or fallback key revoked | **Google authentication failed**; production connection test fails after rename/deploy | Director checks that the IT-team project is still used. Restore the recorded issuer/audience/production subject values or have the implementer update them for a deliberate rename. For key mode, follow the recorded key-rotation procedure. Do not paste credentials into email. |
| Scheduler, deployment or Supabase unavailable/paused | External monitor reports stale health; no recent worker time even with an empty queue | Check provider status pages and Vercel Cron / Supabase project status. Resume a paused Free project in its dashboard; verify the active production deployment and recorded schedule/secret. Use the bookmarked Shared Drive for already-copied work. Escalate if unavailable; jobs recover on return. |
| Source or target file/folder removed/moved | One job shows **Source missing** or **Copy location needs attention** | Check Drive trash and restore the existing file/folder first; do not create lookalike folders. Admin runs Verify/Repair. If the Supabase source is gone before a successful copy, recover the original from the uploader/other backup and upload a revised version; do not mark it copied without bytes. |

Run a quarterly practical check: an ordinary staff member opens a copied document without the portal, identifies its version and copy date, and explains how to upload an edited version back. Review Shared Drive membership and unresolved incidents at the same time.

**7. Test plan, with no real Google in CI.**

Unit tests use a mocked Drive/auth client and fake clock. Cover naming/sanitization and short-ID collisions; both source values; immutable version filenames; off/opt-out behavior; error classification; backoff/jitter/Retry-After; alert grouping and recovery; folder rename; retention; and stream length/version/checksum validation.

Failure-injection tests are the most valuable: two workers claim the same job; expired lease; crash after reserving an ID, after creating a folder, after Google commits bytes but before the DB update; ambiguous 409; source changes; dropped final response; 308 resume at a nonzero offset; session expiry; 401 refresh; access-denied 404; deletion/opt-out during an upload; and a Drive copy edited by staff. Assert that retries reuse the same ID, do not duplicate files/folders, do not overwrite staff edits, and cannot acknowledge with a stale lease token.

Database integration tests verify the finalize transaction rolls back document/outbox/audit together, and test RLS directly with anonymous, client A, client B, staff, admin and service-role identities. Clients must see no jobs/settings/mappings/events and cannot execute claims; staff/admin can read but cannot directly mutate; even staff cannot read upload sessions. Verify leases, event idempotency, retained tombstones and pagination beyond the normal API row cap. These run only in the isolated local/CI stack under the handoff's shared-stack lock rules when implemented; none were run for this design task.

For Playwright E2E, use `DRIVE_COPY_PROVIDER=fake` with a fake HTTP service or durable test adapter separate from production. Simulate resumable sessions, Google IDs, checksums, 409s, quotas, folder moves and permission errors; persist fake state outside an individual worker invocation so restarts are meaningful. Require explicit local/CI mode and a loopback/test destination; fail startup if fake mode is selected in Vercel production. Never make the fake switch a user-controllable query parameter or header. Stub Resend and OIDC exchanges; no real Google/production credentials in CI.

E2E flows: client upload → immediate success despite simulated Drive failure → scheduled retry → one copy; staff share → correct target client/source; v1/v2 remain distinct; business-status change creates no new copy; deletion/retention follows policy; off/on and per-client opt-out/backfill; staff/admin visibility and client denial; large 25 MiB upload plus 25 MiB+1 rejection; restart during upload; and health/alert states. Test the final UI and API behavior, not just adapter calls. One supervised, tiny-file production/staging smoke test is still needed to validate real WIF claims, Workspace policy, permissions and selected scopes; mocks cannot establish those.

**8. Small PRs, dependencies and effort.**

Estimate **10–15 focused engineering days**, plus Workspace/Cloud access coordination and review time. Allow another 2–4 days if implementing narrower `drive.file` bootstrap/recovery, permanent-erasure administration, or broader portal hardening. This includes useful failure tests and operations UI; a happy-path upload prototype is much smaller but would miss the requested reliability.

| PR | Deliverable | Estimate | Sharing/versioning dependency |
|---|---|---:|---|
| 1 | Additive schema, RLS, claim leases, generated types, DB security tests; all copying off | 1–1.5 days | Independent; agree immutable revision/source contract |
| 2 | Separate Drive copy adapter, WIF auth, folder/file ID reservation, streaming resumable uploads, mocked failure tests | 2–3 days | Independent |
| 3 | Atomic finalize/outbox/audit integration, replay safety, both upload sources and revision snapshots; tombstone-first deletion | 2–3 days | Final integration depends on sharing/versioning RPC/schema and deletion contract |
| 4 | Five-minute worker, backoff/circuit breaker, keyset reconciliation, retention, backfill and daily manifest | 2–2.5 days | Can develop on main v1 fixtures; verify new rows after PR 3 |
| 5 | Admin badge/page, toggles, retries, redacted health, grouped email alerts and runbook | 1.5–2 days | Mostly independent; document-row display integrates with new version UI |
| 6 | Fake-provider E2E, real credential/permission smoke test, one-client pilot and controlled backfill rollout | 1.5–3 days | Full acceptance depends on sharing/versioning release |

Sequence fixes that affect data integrity before enabling copies. Keep independent PRs mergeable with the feature off; do not partially enable the worker before atomic enqueue, authorization checks and reconciliation are deployed. Avoid a large portal redesign in the Drive work. Align field/RPC names with the other design before PR 3; this report does not assume or modify that sibling worktree.

**9. Existing provider review and backend findings on main.**

The “stub” is more substantial than its description: `src/lib/google-drive.ts` implements private-key JWT authentication, folder search/create, buffered multipart upload, download and trash. `GoogleDriveDocumentStorageProvider` wraps it as primary storage, but rejects direct-upload signing and metadata lookup. **Do not activate it with `DOCUMENT_STORAGE_PROVIDER=google_drive`.** Build `DriveCopyClient` under a separate server-only module and reuse only suitable small helpers, constants and authorization concepts after review. Leave the primary storage provider on Supabase. Preserve legacy behavior until real legacy rows have been inventoried; do not delete a possibly used provider blindly.

It lacks durable idempotency, WIF, resumable transfer, retry classification and reconciliation. Its same-name folder creation can race and combine identical company names; `GOOGLE_SHARED_DRIVE_ID` is required by env parsing but never used to scope its searches/validate the destination. Its upload buffers the entire file and builds another combined buffer. These are reasons to replace the copy implementation, not evidence that current Supabase-backed uploads already use that broken path.

Findings are static review of the pinned main revision, not a penetration test or claims about uninspected production configuration. P1 = high data-integrity/security impact; P2 = operational/medium; P3 = lower severity. No confirmed critical cross-client disclosure was found in the reviewed paths; the latest migration and storage-prefix checks address the obvious cross-client reference attack.

| Severity | Finding and consequence | Evidence at `origin/main` | Recommended correction |
|---|---|---|---|
| **P1** | Clients can still directly insert plausible rows in their own storage prefix, bypassing finalize's object checks, MIME/size validation and side effects. They can create phantom rows or multiple rows referencing the same existing object; deleting one can remove bytes used by another. An automatic copier must not trust such metadata. | `supabase/migrations/20261004120000_harden_document_and_audit_insert_policies.sql:7`; `supabase/migrations/20260316101500_add_storage_provider_fields_and_bucket.sql:6` has no unique object-reference constraint; validated route is `src/app/api/documents/upload/route.ts:77`. | Make finalized document inserts server-authoritative through a restricted transaction RPC; enforce canonical document-ID/path binding and uniqueness for non-null storage references; revalidate source metadata in the worker. |
| **P1** | Delete removes bytes before committing the document tombstone. A DB failure leaves a live-looking row with lost bytes and no reliable cleanup/copy intent. | `src/app/api/documents/delete/[id]/route.ts:32` and `:42`. | Commit a tombstone plus durable cleanup intents first; perform idempotent storage deletion with retries. |
| **P1, conditional on infrastructure fault** | Finalize deletes the uploaded object on every non-unique insert error. An ambiguous transport/commit failure can mean the row committed even though the caller saw an error, after which cleanup destroys its file. | `src/app/api/documents/upload/route.ts:106` and `:112`. | Re-read by immutable ID before cleanup; use idempotent transactional finalize and deferred orphan cleanup, never destroy bytes while commit outcome is uncertain. |
| **P2** | Download does not exclude `deleted` rows or check inactive-client status. RLS also exposes own rows regardless of deletion/activity. Present deletion normally removes bytes, but retained/restored/orphaned objects could still download; tombstone-first deletion makes this immediately relevant. | `src/app/api/documents/download/[id]/route.ts:16`; `supabase/migrations/20260314131500_create_portal_schema.sql:151`. | Enforce document visibility/deletion and active-client policy consistently in API/RLS before adopting asynchronous cleanup. Confirm intended staff override separately. |
| **P2** | Request fulfillment has a select-then-update race: concurrent uploads can select the same unfulfilled request, overwrite its fulfilled document and emit contradictory audits; update errors are ignored. | `src/app/api/documents/upload/route.ts:131`, `:142`, `:151`. | Claim/fulfill atomically in the finalize transaction, with an unfulfilled predicate/row lock and checked result. |
| **P2** | Email delivery is awaited after commit, has no durable retry, and the returned Resend `error` is not checked. A provider-declared failure can be silent; request timeout/replay cannot safely recover notification state. | `src/app/api/documents/upload/route.ts:165` and `:178`; `src/app/api/documents/request/route.ts:92`. | Inspect results and use a small durable notification outbox/idempotency key; do not let notification delay obscure a committed upload. |
| **P2** | Audit failures are logged but caller routes ignore the returned error; clients can insert some self-attributed audit actions directly. The audit is incomplete and not proof that the corresponding server operation occurred. | `src/lib/portal-server.ts:49`; `src/app/api/documents/upload/route.ts:118`; `supabase/migrations/20261004120000_harden_document_and_audit_insert_policies.sql:33`. | Transactional server-written operation audits; separate client telemetry if needed. New Drive system events must be service-role-only. |
| **P2** | Sign/PUT without finalize leaves private orphan objects; no upload-intent/expiry cleanup path was found in the reviewed routes/migrations. | `src/app/api/documents/upload/sign/route.ts:69`; `src/lib/documents/providers/supabase-storage-provider.ts:120`; `src/app/api/documents/upload/route.ts:90`. | Persist upload intent/expiry; sweep unmatched objects after signed URL lifetime plus a grace period, with a final row/intent recheck before deletion. |
| **P2** | Admin summaries fetch unpaginated full tables; after Supabase's configured response cap, counts/latest uploads can be incomplete. A copier using the same pattern would silently miss backfill documents. | `src/lib/portal-admin.ts:42`; `src/app/api/documents/list/route.ts:24`. | SQL aggregates for counts; explicit pagination/keyset scans for lists, backfill and reconciliation. |
| **P2 if activated; dormant today** | Drive primary provider does not support the current direct-upload protocol; name-based folder creation races and file creation is not idempotent. | `src/lib/documents/providers/google-drive-provider.ts:69`; `src/lib/google-drive.ts:157`, `:175`, `:185`; `src/lib/documents/storage.ts:78`. | Separate copy adapter; keep Supabase primary; fail clearly on unsupported provider configuration. |
| **P2 performance concern; platform-dependent download limit** | Supabase SDK download buffers a Blob, then the route returns it through a Function. Parallel 25 MiB downloads consume memory; Vercel documents a 4.5 MB Function request/response payload limit, so larger responses need deployed validation of the actual streaming path. | `src/lib/documents/providers/supabase-storage-provider.ts:158`; `src/app/api/documents/download/[id]/route.ts:45`. | Stream upstream bytes or issue a short-lived authorized Supabase download URL; retain authorization/audit. Verify 25 MiB on deployed preview, not only local Next.js. |
| **P3** | Category validation uses JavaScript `in`, so inherited keys such as `constructor` pass; malformed runtime request types can also throw in request creation. | `src/lib/portal.ts:87`; `src/app/api/documents/request/route.ts:30`. | Use own-property/enum membership and actual runtime type validation. |

Current main has useful safeguards worth retaining: private 25 MiB bucket restrictions, service-role storage prefix/bucket checks, server-derived finalize metadata, and a unique-violation replay branch that avoids deleting already-recorded objects. This design extends those protections rather than assuming the old unrestricted insert policy is still current.

**10. Documentation checked and implementation references.**

The Vercel connector required reauthentication, so official public documentation was read directly. Live documentation takes precedence over older bundled skill limits. The relevant local Next.js `after()` reference was also read; it explicitly ties background execution to the route's platform duration.

- [Vercel OIDC setup for Google Cloud](https://vercel.com/docs/oidc/gcp), [token claims and request-context behavior](https://vercel.com/docs/oidc/reference).
- [Vercel Cron usage and plan limits](https://vercel.com/docs/cron-jobs/usage-and-pricing), [Functions limits](https://vercel.com/docs/functions/limitations), [Queues beta](https://vercel.com/docs/queues), [Hobby plan](https://vercel.com/docs/plans/hobby).
- [Google Workload Identity Federation](https://cloud.google.com/iam/docs/workload-identity-federation-with-other-providers).
- [Drive resumable uploads and pre-generated IDs](https://developers.google.com/workspace/drive/api/guides/manage-uploads), [Drive scopes](https://developers.google.com/workspace/drive/api/guides/api-specific-auth), [Shared Drive API support](https://developers.google.com/workspace/drive/api/guides/enable-shareddrives), [Drive error handling and service-account quota](https://developers.google.com/workspace/drive/api/guides/handle-errors).
- [Supabase Cron](https://supabase.com/docs/guides/cron), [Database Webhooks](https://supabase.com/docs/guides/database/webhooks), [database-backup coverage](https://supabase.com/docs/guides/platform/backups).
- Local framework reference: `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md`.
