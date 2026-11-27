# Brindavan portal document sharing: design review

Reviewed **`origin/main` at `a3ddc940968582e8fe292177c0014f2d36bc3c65`**, using Git object reads. Read `CLAUDE.md` and `docs/portal-handoff.md` first. No repository changes, branch/worktree operations, Supabase commands, or database tests were performed. The SQL below is a proposed migration, not an executed or database-validated migration. During the review, the local `origin/main` ref advanced to `819f851d7941582f1f69d745184de3fffc07938f`; a read-only diff confirmed the reviewed portal code, migrations, and security tests were unchanged. The updated hosting guidance in `CLAUDE.md` was also read.

## 1. Recommendation and critique of Option A

**Proceed with Option A, with immutable file versions, a small document-series table, and transactional finalization.** Keep Supabase Storage as the sole client-facing document store.

Two corrections to the supplied context:

- The profile table is `public.users`; its column is `role`, of enum type `user_role`.
- Downloads currently fetch a Storage Blob with the service key and return it through Next.js. They do **not** currently issue short-lived download URLs. The Google Drive provider also contains legacy upload/download/delete implementations; only its direct-upload and metadata methods are unsupported.

The owner-facing flow should be simple: open a client, choose **Share with client**, select files, verify the company name, then share. A document row offers **Upload revised version**, **Change progress**, and **Version history**. Display the recipient company prominently before upload, especially when staff have multiple tabs open. There are no internal drafts in this first release: sharing publishes immediately after successful finalization. Say that explicitly in the UI; “email later” must not imply “private draft.”

Important changes to the proposal:

1. **Source is immutable provenance per version.** `client` means uploaded by a client account; `firm` means uploaded by staff/admin. The server derives it. Staff uploading a revision of a client file creates a **firm** version, without changing the original's source. Do not let staff choose arbitrary provenance or impersonate a client uploader.
2. **A chain needs a stable series and a concurrency rule.** A predecessor UUID alone does not prevent branches, cycles, or cross-client links. Use `version_group_id`, an increasing version number, a predecessor, and one series head. Never overwrite Storage objects. Supabase's object version identifier is not application revision history.
3. **Separate progress from lifecycle.** The existing enum combines `uploaded`, `reviewed`, `archived`, and `deleted`. Archive/delete are not progress steps, and progress belongs to the work item rather than every historical file. Keep legacy `documents.status` for compatibility; add series-level `received → in_review → completed`, plus separate archive/delete timestamps. Do not infer that uploading a revised file completes the accounting work.
4. **Separate the two client tabs without losing the original.** “My uploads” shows the most recent *client-sourced* version in each series; “From Brindavan” shows the most recent *firm-sourced* version. A series may occur in both tabs. Show “Original supplied by you” versus “Latest revision from Brindavan,” with one shared progress status. Ordinary history lists all permitted versions. This avoids making the client's original disappear when staff upload version 2.
5. **Recommend client-visible history by default.** Previously shared versions remain downloadable with a clear “Superseded” label. A staff-only series setting, `client_history_visible`, can restrict clients to the overall current version. Enforce this in RLS and download authorization, not just UI filtering. With the setting off, an original that is no longer current also disappears from “My uploads”; explain this to staff. This setting cannot revoke copies already downloaded.
6. **Publication, audit, request fulfillment, and notification enqueueing form one database transaction.** Storage PUT and email delivery are outside that transaction. Use durable upload intents and an outbox to bridge those boundaries.
7. **A firm upload never fulfills a client document request.** Preserve the distinction between “we asked for evidence” and “we sent an output.” Clients cannot revise any existing series in v1; they can upload another independent document. Staff can revise either source.

A smaller first release can ship firm sharing plus the two tabs before revisions. Keep the same series schema from day one. Avoid a full document-management system, collaborative Office editing, Drive synchronization, draft approval, and arbitrary branching in this scope. Keep existing categories initially; financial statements can use `other`, tax computations `tax_documents`, and forms the appropriate existing category.

## 2. Schema and authorization migration

### Access model

Use authenticated, user-scoped clients for reads so RLS remains the read boundary. **Revoke direct document/series/audit mutations from browser roles.** Document, request, and audit mutations go through Next.js handlers and narrowly scoped **service-role-only transactional RPCs**. The handlers authenticate with `auth.getUser()`; they never accept an actor ID from the request body. The RPCs re-read that actor's `public.users` row and validate role/client membership and the active client inside the transaction.

This deliberately closes the current ability to insert document metadata or audit events directly through PostgREST. RLS alone cannot establish that a Storage object was inspected, an audit event actually occurred, or an upload intent was legitimately issued. The insert/update policies below also express the permitted principal-level envelope, but do not grant direct mutations. **Service role bypasses RLS**, so the RPC checks described in section 3 are mandatory, not optional substitutes for policies.

Staff and admin may publish into **any active client**, regardless of `assigned_staff_id`. Clients may publish only new client-sourced roots for their own active client. Only staff/admin change progress, history visibility, archive, or deletion. Staff may read retained inactive/deleted records; clients cannot read inactive-client documents or deleted series.

### Migration prerequisites and rollout

- Inventory duplicate `(storage_bucket, storage_path)` references before adding the unique index; stop and resolve deliberately if any exist. Do not silently discard rows.
- Confirm historical provenance. The SQL conservatively backfills existing rows as `client`, matching the current client upload product flow. Review any imported/seeded/staff-created production rows and correct their source **before installing the immutability trigger**. Do not infer historical uploader role from today's role after staff promotions or reassignment.
- `reviewed` is mapped to completed; `archived` is mapped to archived with received progress because its earlier progress is unknown. Existing deleted objects cannot be recovered by this migration.
- This is the **final cutover schema**. Old finalize/delete code is incompatible with it. In implementation, split expansion/backfill from privilege revocation and new required constraints; switch the routes during a short upload maintenance window, then apply the cutover. Do not run this entire migration ahead of the replacement API.
- No existing Storage policy grants object access to portal users in these migrations. Preserve that: private bucket, no general client/staff object SELECT/UPDATE/DELETE permissions, signed single-object uploads with overwrite disabled.

### SQL: enum extension, committed separately

New enum values must be committed before later migrations use them.

```sql
alter type public.audit_action add value if not exists 'document_shared';
alter type public.audit_action add value if not exists 'document_version_created';
alter type public.audit_action add value if not exists 'document_status_changed';
alter type public.audit_action add value if not exists 'document_history_visibility_changed';
alter type public.audit_action add value if not exists 'document_archived';
alter type public.audit_action add value if not exists 'document_restored';
alter type public.audit_action add value if not exists 'document_purged';
alter type public.audit_action add value if not exists 'notification_sent';
alter type public.audit_action add value if not exists 'notification_failed';
```

### SQL: schema, backfill, constraints, indexes, and policies

```sql
begin;

create type public.document_source as enum ('client', 'firm');
create type public.document_workflow_status
  as enum ('received', 'in_review', 'completed');

create table public.document_series (
  id uuid primary key,
  client_id uuid not null references public.clients(id) on delete restrict,
  workflow_status public.document_workflow_status not null default 'received',
  head_document_id uuid not null,
  head_version integer not null check (head_version >= 1),
  revision bigint not null default 1 check (revision >= 1),
  client_history_visible boolean not null default true,
  archived_at timestamptz,
  deleted_at timestamptz,
  delete_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, client_id),
  check (deleted_at is null or nullif(btrim(delete_reason), '') is not null)
);

alter table public.documents
  add column source public.document_source not null default 'client',
  add column version_group_id uuid,
  add column version_number integer not null default 1,
  add column supersedes_document_id uuid,
  add column predecessor_version integer generated always as
    (case when version_number > 1 then version_number - 1 end) stored;

insert into public.document_series (
  id, client_id, workflow_status, head_document_id, head_version,
  archived_at, deleted_at, delete_reason, created_at, updated_at
)
select id, client_id,
  case when status = 'reviewed'
       then 'completed'::public.document_workflow_status
       else 'received'::public.document_workflow_status end,
  id, 1,
  case when status = 'archived' then updated_at end,
  case when status = 'deleted' then updated_at end,
  case when status = 'deleted' then 'Legacy deletion; reason unavailable' end,
  created_at, updated_at
from public.documents;

update public.documents set version_group_id = id;
-- Apply any evidence-backed historical source corrections here.
alter table public.documents alter column version_group_id set not null;

alter table public.documents
  add constraint documents_positive_version check (version_number >= 1),
  add constraint documents_root_or_revision check (
    (version_number = 1 and supersedes_document_id is null
      and id = version_group_id)
    or
    (version_number > 1 and supersedes_document_id is not null
      and supersedes_document_id <> id)
  ),
  add constraint documents_group_version_unique
    unique (version_group_id, version_number),
  add constraint documents_version_identity_unique
    unique (id, client_id, version_group_id, version_number),
  add constraint documents_series_fk
    foreign key (version_group_id, client_id)
    references public.document_series(id, client_id)
    deferrable initially deferred,
  add constraint documents_predecessor_fk
    foreign key (supersedes_document_id, client_id,
                 version_group_id, predecessor_version)
    references public.documents(id, client_id,
                                version_group_id, version_number)
    deferrable initially deferred;

alter table public.document_series
  add constraint document_series_head_fk
    foreign key (head_document_id, client_id, id, head_version)
    references public.documents(id, client_id, version_group_id, version_number)
    deferrable initially deferred;

-- A predecessor can have only one successor. Never reuse a number after deletion.
create unique index documents_one_successor
  on public.documents(supersedes_document_id)
  where supersedes_document_id is not null;
create unique index documents_one_storage_object
  on public.documents(storage_bucket, storage_path)
  where storage_provider = 'supabase';
create index documents_series_source_version
  on public.documents(version_group_id, source, version_number desc);
create index documents_client_source_created
  on public.documents(client_id, source, created_at desc, id desc);
create index document_series_client_live
  on public.document_series(client_id, updated_at desc, id desc)
  where deleted_at is null;

-- Preserve legacy provider rows, but enforce this on every new version.
-- NOT VALID deliberately leaves pre-existing legacy rows unvalidated.
alter table public.documents add constraint documents_new_object_shape check (
  storage_provider is not null and storage_provider = 'supabase'
  and storage_bucket is not null and storage_bucket = 'portal-documents'
  and storage_path is not null
  and storage_path like 'client/' || client_id::text || '/%'
  and position('..' in storage_path) = 0
  and gdrive_file_id is null and gdrive_link is null
  and file_size is not null and file_size between 1 and 26214400
  and mime_type is not null and mime_type in (
    'application/pdf', 'image/jpeg', 'image/png',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
) not valid;

-- Upload reservations are private server state, not published documents.
create table public.document_upload_intents (
  id uuid primary key default extensions.gen_random_uuid(),
  actor_id uuid not null references public.users(id),
  client_id uuid not null references public.clients(id) on delete restrict,
  idempotency_key uuid not null,
  request_fingerprint text not null,
  document_id uuid not null unique,
  source public.document_source not null,
  predecessor_id uuid references public.documents(id),
  request_id uuid references public.document_requests(id),
  expected_series_revision bigint,
  category public.document_category not null,
  year integer not null check (year between 1900 and 9999),
  original_filename text not null check (
    length(original_filename) between 1 and 255
    and length(btrim(original_filename)) > 0
  ),
  storage_bucket text not null default 'portal-documents'
    check (storage_bucket = 'portal-documents'),
  storage_path text not null unique,
  expected_size bigint not null check (expected_size between 1 and 26214400),
  expected_mime_type text not null check (expected_mime_type in (
    'application/pdf', 'image/jpeg', 'image/png',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )),
  expires_at timestamptz not null,
  finalized_document_id uuid references public.documents(id),
  finalized_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (actor_id, idempotency_key),
  check (storage_path like 'client/' || client_id::text || '/%'
         and position('..' in storage_path) = 0),
  check ((predecessor_id is null and expected_series_revision is null)
         or (predecessor_id is not null and expected_series_revision is not null
             and expected_series_revision >= 1)),
  check (request_id is null or (source = 'client' and predecessor_id is null)),
  check ((finalized_document_id is null and finalized_at is null)
         or (finalized_document_id is not null and finalized_at is not null
             and finalized_document_id = document_id)),
  check (cancelled_at is null or finalized_at is null),
  check (expires_at > created_at)
);
create index upload_intents_cleanup
  on public.document_upload_intents(expires_at)
  where finalized_at is null;

-- A job is one frozen message to one recipient; retries reuse the job ID.
create table public.portal_notification_jobs (
  id uuid primary key default extensions.gen_random_uuid(),
  client_id uuid not null references public.clients(id),
  recipient text not null,
  state text not null default 'pending'
    check (state in ('pending', 'sending', 'sent', 'failed', 'cancelled')),
  message_payload jsonb not null,
  attempts integer not null default 0 check (attempts >= 0),
  next_attempt_at timestamptz not null default now(),
  lease_until timestamptz,
  provider_message_id text,
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  unique (id, client_id, recipient)
);
create table public.portal_notification_events (
  id uuid primary key default extensions.gen_random_uuid(),
  event_key text not null,
  client_id uuid not null references public.clients(id),
  recipient text not null,
  document_id uuid references public.documents(id),
  actor_id uuid not null references public.users(id),
  kind text not null check (kind in ('shared', 'revised', 'completed', 'uploaded', 'requested')),
  not_before timestamptz not null default (now() + interval '5 minutes'),
  job_id uuid,
  created_at timestamptz not null default now(),
  unique (event_key, recipient),
  foreign key (job_id, client_id, recipient)
    references public.portal_notification_jobs(id, client_id, recipient)
);
create index notification_events_ready
  on public.portal_notification_events(not_before, client_id, recipient)
  where job_id is null;
create index notification_jobs_ready
  on public.portal_notification_jobs(next_attempt_at)
  where state in ('pending', 'sending');

-- Remove ALL previous document policies, including the permissive staff FOR ALL.
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'documents'
  loop
    execute format('drop policy %I on public.documents', p.policyname);
  end loop;
end $$;

alter table public.document_series enable row level security;
alter table public.document_upload_intents enable row level security;
alter table public.portal_notification_jobs enable row level security;
alter table public.portal_notification_events enable row level security;

create policy series_select on public.document_series
  for select to authenticated using (
    public.get_user_role() in ('staff', 'admin')
    or (
      public.get_user_role() = 'client'
      and client_id = public.get_user_client_id()
      and deleted_at is null
      and exists (select 1 from public.clients c
                  where c.id = document_series.client_id and c.is_active)
    )
  );

create policy documents_select on public.documents
  for select to authenticated using (
    public.get_user_role() in ('staff', 'admin')
    or (
      public.get_user_role() = 'client'
      and client_id = public.get_user_client_id()
      and status <> 'deleted'
      and exists (
        select 1 from public.document_series s
        where s.id = documents.version_group_id
          and s.client_id = documents.client_id
          and s.deleted_at is null
          and (s.client_history_visible or s.head_document_id = documents.id)
      )
    )
  );

-- Defense in depth if DML is ever granted in a later, reviewed migration.
-- Current browser privileges below still deny all direct INSERTs.
create policy documents_insert on public.documents
  for insert to authenticated with check (
    uploaded_by = auth.uid()
    and status = 'uploaded'
    and exists (select 1 from public.clients c
                where c.id = documents.client_id and c.is_active)
    and (
      (public.get_user_role() in ('staff', 'admin') and source = 'firm')
      or (
        public.get_user_role() = 'client'
        and client_id = public.get_user_client_id()
        and source = 'client' and version_number = 1
        and supersedes_document_id is null
      )
    )
  );

-- Progress and visibility live on the series; only staff may change them.
create policy series_staff_insert on public.document_series
  for insert to authenticated with check (
    public.get_user_role() in ('staff', 'admin')
    and exists (select 1 from public.clients c
                where c.id = document_series.client_id and c.is_active)
  );
create policy series_staff_update on public.document_series
  for update to authenticated
  using (public.get_user_role() in ('staff', 'admin'))
  with check (public.get_user_role() in ('staff', 'admin'));

-- No documents UPDATE/DELETE policy: versions are immutable.
-- No browser policies on intents or notification tables: server-only.
drop policy if exists "Authenticated users can insert own audit events"
  on public.audit_trail;

revoke all privileges on public.document_series,
  public.document_upload_intents, public.portal_notification_jobs,
  public.portal_notification_events from public, anon, authenticated;
revoke insert, update, delete, truncate, references, trigger
  on public.documents, public.document_requests, public.audit_trail
  from public, anon, authenticated;
revoke select on public.documents, public.audit_trail from public, anon;
grant select on public.documents, public.document_series,
  public.audit_trail to authenticated;
grant all privileges on public.document_series,
  public.document_upload_intents, public.portal_notification_jobs,
  public.portal_notification_events to service_role;
grant select, insert, update, delete on public.documents,
  public.document_requests, public.audit_trail to service_role;

-- Prevent destructive client deletion through the old staff FOR ALL policy.
-- Deactivation is the normal action; purge is a separate retention process.
drop policy if exists "Staff can manage clients" on public.clients;
create policy clients_staff_insert on public.clients
  for insert to authenticated
  with check (public.get_user_role() in ('staff', 'admin'));
create policy clients_staff_update on public.clients
  for update to authenticated
  using (public.get_user_role() in ('staff', 'admin'))
  with check (public.get_user_role() in ('staff', 'admin'));
revoke delete, truncate on public.clients from public, anon, authenticated;

create function public.reject_document_version_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'Document versions are immutable; create a revision'
    using errcode = '23514';
end;
$$;
revoke all on function public.reject_document_version_update() from public;
create trigger immutable_document_version
  before update on public.documents
  for each row execute function public.reject_document_version_update();

create trigger set_updated_at_document_series
  before update on public.document_series
  for each row execute function public.update_updated_at();

commit;
```

The predecessor FK includes **client, series, and the immediately preceding version number**. Combined with root identity, version uniqueness, and one-successor uniqueness, it prevents cross-client links, cross-series links, skipped predecessors, cycles, and forks. The head FK guarantees the head belongs to that client/series/version. The finalization transaction additionally guarantees it advances to the newest version; a foreign key alone does not guarantee “newest.”

The SQL does not redefine the existing `users` or request RLS policies; request mutations are nevertheless restricted to server-only execution by the new table grants. If inactive access is intended as a complete portal suspension, apply the same active-client rule to request/company reads too; document suspension alone is not a complete account suspension.

**Required accompanying RPC implementation:** create `reserve_document_upload`, `finalize_document_upload`, `set_document_progress`, `set_document_history_visibility`, `soft_delete_document_series`, and `create_document_request`. Existing download/request audit writes must also switch to trusted server-only paths when direct audit INSERT is revoked. They accept a server-authenticated actor UUID, never expose raw table writes, and run all relevant database operations in one transaction. Use `SECURITY INVOKER` with only `service_role` execution rights; revoke the default function `PUBLIC` execute grant and any `anon`/`authenticated` execute grants immediately in the same migration that creates each function. Fully qualify objects and set `search_path = ''`. No dynamic SQL or arbitrary metadata patches. All mutation RPCs must use a consistent lock order: actor, client, intent when applicable, series when applicable, then request. The transaction algorithms below are part of the implementation contract; this review supplies the structural SQL, not a purported complete stored-procedure implementation.

## 3. API changes and transaction contracts

### Authorization and upload signing

Keep `POST /api/documents/upload/sign`. Require JSON of the correct types, bounded strings, a UUID idempotency key, allowed category, integer byte size, and accepted MIME type. Reject unknown security-sensitive fields such as `source`, `uploadedBy`, `status`, `storageBucket`, `versionNumber`, and `versionGroupId` rather than silently accepting them.

- A client request has no `clientId`; derive it from the authenticated user's database profile. A supplied different client ID is rejected, not ignored.
- A staff/admin request requires `clientId`. Validate it as a UUID, resolve it, and require `clients.is_active`. No assigned-staff restriction.
- Require the exact role, not merely non-null `profile.client_id`.
- Derive `source` and actor on the server. An unlinked/missing profile fails closed.
- Reserve an intent using a fresh server UUID for the document and a normalized request fingerprint. Uniqueness on `(actor_id, idempotency_key)` returns the existing intent for the same payload; a different payload returns 409.
- Generate `client/<clientId>/<uploadYear>/<category>/<documentId>-<sanitizedFilename>` using the existing provider. Keep `client/` as tenant ownership, not provenance. Source does not belong in authorization-sensitive path parsing. Do not accept a caller-supplied path.
- Persist intent **before** issuing the signed URL. Signing failure can be retried for that intent. Before reissuing a URL, persist a conservative latest expiry so cleanup cannot run while that token remains valid; committed intents return the existing result and never receive another upload URL. Explicitly disable upsert. Never sign an existing committed object's path. Return `uploadId`, the upload URL/token, and its actual validity information; do not claim an arbitrary shorter provider-token lifetime.
- Separate upload year from accounting period in a later small field if needed. The current `year` is the upload year; a 2025 financial statement uploaded in 2026 must not acquire a false accounting-period meaning.

An optional client `requestId` is validated and bound into the intent and fingerprint; staff share/revision payloads cannot set it. Use a bounded reservation expiry, for example two hours, aligned with the verified Supabase SDK behavior. Recheck authorization at finalize: signing is not a permanent grant to publish. A still-valid signed token may PUT after deactivation, but cannot publish and is later cleaned up. Rate-limit reservations per actor/client and bound concurrent pending uploads.

### Finalization

Change `POST /api/documents/upload` to accept `{uploadId}`. No client-supplied path or document metadata is authoritative. The route authenticates, loads the private intent using the service client, verifies actor ownership, and reads Storage `info()` for the recorded bucket/path. Require an existing, nonempty object with the expected byte size and normalized MIME type, within the allow-list and 25 MiB limit. Record the actual Storage object version. Do not treat `Content-Type` metadata as a content inspection result.

Call the service-only finalization RPC with authenticated actor, intent ID, and **server-observed** object metadata. Its algorithm:

1. Lock the actor row for share and verify current role/client association. Lock the client row for share; require active. This serializes publication against deactivation. Role/deactivation changes after the transaction commits govern subsequent reads.
2. Lock the upload intent `FOR UPDATE`, require actor match. If already committed, return its existing document ID with 200 and `alreadyFinalized: true`; do not resend email or audit again. This replay check occurs before object metadata validation on retries, after current authorization checks.
3. For an uncommitted intent, require unexpired/uncancelled and validate all stored bindings. A root client upload must be `source=client` and have no predecessor; a staff upload must be `source=firm`.
4. For a root, insert the series and document in one transaction using the deferred head/series FKs. Client roots start `received`; standalone firm outputs start `completed` because “Share” means ready for the client. If staff need incomplete deliverables, they must deliberately reopen progress afterwards; internal drafts are a separate future feature.
5. For a revision, lock the series `FOR UPDATE`, verify active/not deleted/not archived, match the expected head and series revision, and reject a deleted predecessor. Insert `head_version + 1`, then advance the head and increment `revision`. Keep category/year consistent with the predecessor for v1. Preserve current progress unless an explicit staff action changes it.
6. Insert authoritative audit rows. Root client upload: `upload`. Root firm output: `document_shared`. Any staff revision: `document_version_created` with predecessor, group, source, version, and old/new head. No need to emit redundant upload events for firm operations.
7. Only a client-sourced root may fulfill a request. Prefer an explicitly selected request ID, verified against client/category and locked inside the transaction. If retaining automatic matching, lock one oldest unfulfilled matching request using `FOR UPDATE SKIP LOCKED`, then update with `fulfilled=false` in the predicate. Insert `request_fulfilled` only if an update actually succeeded. Never fulfill every matching request.
8. Insert notification outbox events with stable event keys, e.g. `document:<id>:shared`. Mark the intent finalized. Commit all database effects together.

An audit or outbox insert failure rolls back publication. A Storage failure returns a retryable error; it does not produce a visible document. A DB timeout with uncertain commit must trigger an intent lookup/retry, **not immediate Storage deletion**. Cleanup only removes an uncommitted object's exact reserved path after verifying no document references it and waiting past the latest signed-token expiry plus a safety margin. Successful publication returns 201 initially, 200 on replay.

### Revised version endpoint and concurrent staff

`POST /api/documents/[id]/versions/sign` accepts file metadata, idempotency key, and `expectedSeriesRevision`. It is staff/admin-only. Resolve the predecessor by ID, derive its client and group on the server, and require that it is the current live head. Reserve a firm-sourced intent bound to that predecessor/revision. Use the same Storage PUT and finalize route.

If Alice and Bob both start from v1, both may upload bytes; finalization locks the series. The first transaction creates v2. The second receives **409 `VERSION_CONFLICT`**, with the current head available to authorized staff. Do not silently turn Bob's stale edit into v3. Show “A newer version was shared. Download it and reconcile your changes.” Preserve Bob's local file and retain the abandoned object only until cleanup. Constraints are a second line of defense if locking is accidentally weakened.

### Progress endpoint

`PATCH /api/documents/[id]/status` resolves the document's series. Body: `{status, expectedSeriesRevision, reason?}`. Staff/admin only; require active client and nondeleted/nonarchived series. Lock the series, compare revision, and increment on change. Normal transitions: received → in_review → completed; allow received → completed for simple work. Reopening completed → in_review requires a short reason. Other regressions are rejected. Historical document IDs must not silently update a stale series head: require current head or return 409.

Write `document_status_changed` with old/new state and reason in the same transaction. A repeated request setting the already-current value is a no-op success and emits nothing. A stale request requesting a different value returns 409. Do not use `updated_at` as the concurrency token.

The history visibility endpoint follows the same staff authorization and revision check, and emits `document_history_visibility_changed`. Clients may use `includeHistory=true` to request permitted history; that parameter cannot grant access.

### Lists, downloads, and existing pages

`GET /api/documents/list` accepts validated `source`, category, year, bounded search, `includeHistory`, cursor, and `limit` (default 50, maximum 100). Clients cannot switch tenants; staff must provide an authorized `clientId`. Return safe fields including series ID, source, version, predecessor, progress, latest flag, and permitted history link. Never return signed upload tokens, internal notes, private intents, outbox payloads, or storage references in the API DTO. Treat the existing `documents.notes` as client-visible; internal staff notes need a separate protected table because a DTO alone cannot hide a column from direct authorized SELECT.

Default tab queries select the latest **per series and source among RLS-visible rows**; history queries select a single permitted series. Select the latest rows before applying filename search so searching an old filename does not accidentally promote an old version into the current list. Use stable `(created_at,id)` or `(version_number,id)` keyset ordering. Any SQL read function/view must preserve invoker RLS (`security_invoker` for views), with tests for direct access; avoid owner-bypass views.

Update the server-rendered queries in `src/app/portal/page.tsx`, `src/lib/portal-admin.ts`, DTOs in `src/lib/portal.ts`, and dashboard metrics as well as the list route. They currently query independently. Count logical series for “Documents,” versions for upload activity, and all retained object bytes for staff storage reporting. Client metrics must not reveal hidden history counts/bytes. “Documents you've shared” counts client-sourced versions only.

Downloads authorize the exact version using user-scoped RLS, then explicitly reject deleted series/documents even for staff's normal download endpoint. For Supabase rows, issue a short-lived (e.g. 60-second) attachment URL and redirect, rather than buffering a 25 MiB Blob through Vercel. Add `Cache-Control: private, no-store` and avoid logging signed URLs. Audit **download authorization/URL issuance**, not a claim that the recipient fully read the file. Keep the provider's tenant-prefix/bucket guard. Existing signed links can survive a visibility toggle until expiry; no portal can revoke already downloaded copies.

### Deletion and audit

Change the existing delete endpoint to **soft-delete the whole series**, with staff authorization, an expected revision, and a reason. It sets `document_series.deleted_at`; it does not delete the object or mutate version rows. History must not cause an older version to become current again. A separate admin retention process eventually purges bytes after retention/hold checks; record `document_purged` with durable identifiers before any metadata removal. Prefer keeping metadata tombstones so foreign keys and audit continuity survive.

Retain existing `delete` for series soft deletion, with explicit scope in metadata. Audit records include real actor, client, version/group, old/new values, request correlation ID, and bounded request context. IP/user-agent are supporting metadata, not authentication evidence. New code must check audit errors. Use `notification_sent` to mean accepted by the provider, not delivered/read. Scheduled system work should retain the initiating actor on notification records and mark `system=true`; a general purge worker will need a designated service actor or a separately designed nullable/system-actor audit model because current `audit_trail.user_id` is mandatory.

## 4. Notifications without bulk-upload spam

Continue using Resend with a verified Brindavan sender and a monitored Google Workspace reply-to. Workspace does not require moving document storage into Drive or emailing attachments.

- Firm share/revision: **“New documents from Brindavan Accounts”**, count of newly available files, and a canonical HTTPS portal link. Avoid confidential filenames, account figures, attachments, and bearer download URLs in email.
- Client upload: notify assigned staff, with the existing firm fallback address.
- Progress: update the portal immediately. Default to email only on completion; do not email every in-review transition. A completion and a share within one digest become one notification.
- Derive recipients from linked client-role accounts, not arbitrary upload payloads. Do not automatically add `clients.contact_email` unless it is also a verified authorized portal recipient. Send one message per recipient; do not expose other users' addresses in To/CC. Recheck current client membership and active status before delivery.

Use the provided durable outbox. On finalize (and transactional request creation), insert one event per intended recipient with a unique `(event_key,recipient)`. A worker groups pending events by **client and recipient** after a five-minute debounce. Once a group is due, it may include newer pending events for that same group, so a ten-file upload normally produces one email. An explicit “Notify now” action may flush that group; it must not publish unfinalized files. A very long batch can produce a later digest, which is preferable to delaying notification indefinitely.

Lock the client row while assigning unclaimed events to a new frozen job, then release the transaction before calling Resend. Concurrent workers cannot assign an event twice. Use a job lease for sending/recovery and the job UUID as the provider idempotency key. Retry the **same immutable job payload**, checking both thrown errors and Resend's returned `{error}`. Mark accepted jobs sent and audit them; expose terminal failures to staff without undoing publication. Recheck recipient authorization on retries and cancel a job if it no longer applies.

Exactly-once external email delivery is not guaranteed after an ambiguous network failure or beyond the provider's deduplication window. Retry within the verified provider window; route older uncertain jobs for reconciliation rather than blindly resending. Alert on unclaimed/failed jobs. The durable queue must run from a scheduled worker, not an unawaited promise after a Vercel response.

## 5. Edge cases, retention, and PDPA

- **Inactive/deleted client:** reject new sign/finalize/revise/status operations; RLS denies client document reads. Staff can inspect retained records. Sign/finalize revalidation and client-row locks cover deactivation races. Use deactivation rather than hard deletion. A missing client returns 404 without disclosing foreign records.
- **Deleted/archived series:** no revision. Explicitly restore/unarchive with an audit first if permitted. Soft-deleting a head does not reveal a predecessor. Clients never download a deleted series. Purged bytes are not recoverable by “restore.”
- **Original/history retention:** retain all committed versions while the business/legal purpose remains. History visibility is an access setting, not a retention policy. Do not apply a blanket automatic deletion period without classifying tax/accounting records, contractual obligations, and legal holds. The firm's retention schedule should address relevant Singapore recordkeeping requirements, including records commonly subject to five-year obligations, without claiming every portal upload has the same statutory period.
- **Size/MIME:** keep the existing 25 MiB limit for both directions initially. PDF, XLSX, DOCX, JPG, and PNG are already supported. Reject legacy XLS/DOC, XLSM/DOCM, arbitrary ZIP, HTML, and executables unless deliberately added with matching bucket/server/UI rules. Prefer final PDFs for signed outputs and XLSX/DOCX when editable delivery is required.
- **Actual content:** MIME metadata is uploader-controlled. Office ZIP signature checking and malware scanning are separate controls. At minimum validate content signatures/OOXML package type before publication; do not parse or execute document content. A robust scanner/quarantine pipeline is additional scope with its own failure/retry policy. Password-protected/uninspectable files need an explicit rule rather than an implicit scan pass.
- **Local workflow:** staff download/edit/re-upload; the portal cannot secure unmanaged laptops, local copies, macro execution, or emailing downloaded attachments. Use managed Workspace accounts, staff MFA, device controls, and an offboarding process.
- **PDPA:** private Supabase Storage and Singapore hosting help, but are not a compliance determination. Confirm actual project region, vendor/subprocessor arrangements, access purpose, retention, backup deletion behavior, transfer safeguards, breach response, and access reviews. Vercel, Resend, observability tools, backups, and email routing remain relevant data flows. Keep filenames/content out of routine telemetry and minimize notification data.
- **Later Drive copy:** one-way, staff-only, after committed client upload, with immutable document ID as deduplication key. No Drive edits sync back, no client links, no public sharing. Account for copied-file retention/deletion and failures; this adds another controlled copy even if the portal remains authoritative. Keep it out of this release.

## 6. Specific security and integration tests

Extend `tests/e2e/security.spec.ts` using existing browser sessions plus user-scoped Supabase clients. These are proposed tests; none were run in this review.

1. Anonymous sign/finalize/revise/status/history-toggle/delete fail with 401; clients fail staff mutations with 403. Test both staff and admin, including staff not assigned to the chosen active client.
2. Client forges `source='firm'`, uploader, workflow state, group/version, predecessor, path, or foreign `clientId`: API rejects; direct PostgREST INSERT/UPDATE fails 42501. Also prove raw staff document writes are denied under the new RPC-only design. A valid own-client upload still succeeds through the API.
3. Client cannot revise their own client upload, their own firm's output, or any foreign document. Cannot change progress/history settings through REST, RPC, or direct table calls. All service-only mutation RPCs are inaccessible to anon/authenticated roles.
4. Cross-client and cross-series predecessor links fail database constraints in privileged fixture tests. Test self-link, cycle, skipped version, second successor, duplicate version number, and a head pointing outside its series. Existing fixture helpers must create valid series/versions atomically.
5. Tenant isolation across lists, history, download, cursor/search, server-rendered pages, metrics, and direct SELECT. Add two users of the same client to establish intended company-level sharing.
6. History on: original and superseded firm revisions are visible and downloadable. History off: only overall head is visible through API **and direct SELECT**; historical download returns 404. Staff still see history. No hidden filename/count leaks in client DTOs or metrics.
7. Bind intent to actor: client B, another user of the same client, and another staff user cannot finalize actor A's intent. Changing client/source/path/category after signing cannot alter publication. Unknown/expired/cancelled intents fail.
8. Deactivate client or change actor role/client association between sign and finalize: publication denied. Concurrent finalize/deactivation yields one serializable authorization outcome, not an orphan visible row. No client reads after deactivation.
9. Two staff finalize different revisions of the same head concurrently: exactly one new version/head/audit/outbox set; loser gets 409 and no notification. Two concurrent replays of the same intent both resolve to the one committed document. No blob deletion on replay or uncertain DB timeout.
10. Status update races against another status change or revision: stale revision returns 409. Test transition matrix, reopening reason, no-op retry, and client denial. Firm revision preserves progress and never fulfills a request.
11. Two client uploads compete for one matching request: exactly one fulfillment and one fulfillment audit. Test explicit foreign/mismatched request IDs and rollback on injected audit/outbox failure.
12. Validate 0 bytes, fractional sizes, size lies, disallowed MIME, empty MIME, mismatched stored metadata, path traversal, malformed UUIDs, inherited category names such as `toString`, and replacement/upsert attempts. Valid PDF/XLSX/DOCX fixtures are needed if content inspection is added; the existing 6 MiB percent-byte “PDF” fixture is not a real PDF.
13. Upload and download 6 MiB and boundary 25 MiB files. Test the download redirect's short TTL, attachment name, private cache headers, and foreign-version denial. Add a Vercel preview smoke check because a local Next.js server does not reproduce Vercel response limits.
14. Delete/restore series, then try revision and download. Original bytes remain until retention purge; deleted head does not resurrect old versions. Expired-intent cleanup cannot delete committed/shared objects or valid pending uploads.
15. Ten firm uploads plus completion produce one digest per authorized recipient/client. Retry finalize, run two workers, inject Resend returned errors/timeouts, expire worker leases, and remove a recipient before send. Assert no tenant mixing, address disclosure, duplicate event assignment, or false “sent” result.
16. Verify migration/backfill against uploaded/reviewed/archived/deleted and legacy provider fixtures. Test permission grants in addition to RLS; replace the existing test expectation of replay 409 with idempotent success. Keep the provider tenant-prefix test even if its malformed-row setup must bypass constraints in an isolated database fixture.

Run lint, typecheck, build, targeted integration/security tests, then the full local-Supabase E2E suite in implementation. Follow the repository's shared-stack lock rule then; this review did not touch that stack.

## 7. Build order and effort

For one engineer familiar with this repository, allow **8–12 engineering days**, plus approximately 1–2 days of owner UAT/review. This includes a usable UI and the targeted security tests, not just route edits. A managed malware/quarantine integration adds roughly 2–4 days depending on vendor and operational requirements.

| PR | Deliverable | Estimate |
|---|---|---:|
| 1 | Fix current download delivery, audit/error handling prerequisites, and deletion semantics; add focused regressions | 1–1.5 days |
| 2 | Add series/intents/outbox schema and backfill, constraints, read RLS, generated types; keep feature gated and defer incompatible cutover | 1.5–2 days |
| 3 | Implement transactional RPCs, staff sign/finalize, idempotency, client upload compatibility, atomic request fulfillment; cut over write grants | 2–2.5 days |
| 4 | Admin “Share with client,” source tabs, safe list/history queries and metrics, durable notification worker | 1.5–2 days |
| 5 | Revision flow, progress/history controls, conflict UI, retention cleanup, remaining security tests and UAT fixes | 2–4 days |

Keep PRs reviewable within those areas; do not deploy half of the write cutover. Enable firm sharing only once notification delivery and authorization tests pass. Revisions can remain gated until PR 5. Update `docs/portal-handoff.md` with operating procedures, failed-job recovery, deactivation, history visibility, and retention ownership.

## 8. Other backend findings on main, severity ranked

References below are **paths and line numbers at the reviewed `origin/main` SHA**, not claims about the currently checked-out branch. These are static-review findings, not observed production incidents.

### High

1. **Large downloads are buffered through the function despite 25 MiB uploads.** `src/lib/documents/providers/supabase-storage-provider.ts:158–169` calls `.download()` and returns a Blob; `src/app/api/documents/download/[id]/route.ts:29–49` returns that Blob through Next.js. This risks Vercel payload-limit failures and unnecessary memory use. The local 6 MiB test at `tests/e2e/security.spec.ts:192–233` cannot establish deployed behavior. Use short-lived signed attachment redirects or a deliberately verified streaming architecture.
2. **Delete removes bytes before recording state or audit.** `src/app/api/documents/delete/[id]/route.ts:31–58`. A later DB failure leaves an uploaded-looking row pointing at missing bytes; successful deletion also destroys the original immediately. This directly conflicts with revision retention. Replace with transactional soft deletion and a controlled asynchronous purge.
3. **Mutation/audit integrity is not transactional, and clients can manufacture plausible evidence.** `src/lib/portal-server.ts:49–62` returns audit errors but upload/download/delete/request callers ignore them (`upload/route.ts:118`, `download/[id]/route.ts:31`, `delete/[id]/route.ts:53`, `request/route.ts:65`). Moreover, `supabase/migrations/20261004120000_harden_document_and_audit_insert_policies.sql:7–29` permits client metadata inserts without an issued upload intent or object verification, and `:33–53` permits client-authored audit assertions, including `request_fulfilled` with a null document. Tenant boundaries are improved, but these records are not authoritative proof. Close raw writes and transact trusted publication/audit.
4. **Request fulfillment races and ignores update errors.** `src/app/api/documents/upload/route.ts:131–161` selects an unfulfilled request, then updates by ID without a lock or `fulfilled=false` predicate. Concurrent uploads can both claim it, overwrite its document link, and emit duplicate or inaccurate fulfillment events. Use the transaction/locking contract above.

### Medium

5. **Inactive/deleted access is inconsistently enforced.** `supabase/migrations/20260314131500_create_portal_schema.sql:151–161` leaves client SELECT unrestricted by lifecycle or active client, and retains a staff `FOR ALL` policy. `download/[id]/route.ts:16–29` does not check either state. Ordinary lists hide deleted rows, but direct metadata reads do not; an inactive client can still read/download existing files. A deleted object's bytes may already be gone, so this is not a claim that every deleted document remains downloadable. Replace read policies and make suspension semantics explicit.
6. **The old staff `FOR ALL` policy bypasses newer insert restrictions.** `supabase/migrations/20260314131500_create_portal_schema.sql:159–161` remains alongside the later insert policy. Permissive policies OR together; consequently staff inserts need not satisfy the newer `uploaded_by=auth.uid()` check, and staff can directly update/delete version metadata. Staff trust does not justify misleading uploader history. Replace the blanket policy, not merely add another policy.
7. **Notification success is overstated and failures are lost.** Upload `route.ts:178–193` and request `route.ts:92–108` await Resend but ignore its returned error field; neither has a durable retry record. `src/components/portal/AdminClientDetailShell.tsx:135–139` reports notification sent after API success regardless. Request recipients at `request/route.ts:78–85` also include an unlinked contact email. Use the outbox and authorized recipients, and distinguish queued/accepted/failed.
8. **Document lists silently depend on the API row cap.** `src/app/api/documents/list/route.ts:24–43`, `src/lib/portal-admin.ts:44–54,145–158`, and `src/app/portal/page.tsx:47–60` have no pagination. The dashboard can omit older documents and misstate counts as volume grows, even though `src/lib/portal-metrics.ts:69–86` now pages metrics. Add shared paginated read helpers.
9. **No durable upload reservation/cleanup record; failure cleanup can be destructive under uncertainty.** `upload/sign/route.ts:69–82` signs a new object without persistent intent state. `upload/route.ts:106–114` deletes the object for non-unique insert errors. A lost/ambiguous database response can therefore be handled as a failed insert even when publication committed. Abandoned successful PUTs also have no cleanup queue. Durable intent reconciliation fixes both; never infer “safe to delete” from a transport error alone.

### Low

10. **Category validation accepts inherited object properties.** `src/lib/portal.ts:87–89` uses `value in DOCUMENT_CATEGORY_LABELS`; values such as `toString` pass. PostgreSQL enum checks limit the impact, but signing may still issue unusable paths and later failure behavior is confusing. Use `Object.hasOwn` or a fixed enum schema.
11. **Sanitizer/parser disagree about ordinary filenames with consecutive dots.** `src/lib/portal.ts:111–113` preserves `..`; the provider parser/guard at `src/lib/documents/providers/supabase-storage-provider.ts:37,80–84` rejects any path containing it. A name such as `accounts..xlsx` can sign and upload, then fail finalization. Normalize/reject consistently before issuing the URL.
12. **Core document query failures can look like an empty library.** `src/app/portal/page.tsx:47–75` destructures data without checking query errors, then renders empty arrays. Surface a document-library error separately from the deliberately optional metrics warning.

Also add `import "server-only"` to `src/lib/supabase/admin.ts:1` as a build-time guard. Its current environment variable naming does not itself expose the service key, but the guard would enforce the repository's intended import boundary.
