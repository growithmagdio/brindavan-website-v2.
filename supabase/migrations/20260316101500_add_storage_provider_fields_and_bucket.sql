create type public.storage_provider as enum ('supabase', 'google_drive');

alter table public.documents
  alter column gdrive_file_id drop not null;

alter table public.documents
  add column if not exists storage_provider public.storage_provider,
  add column if not exists storage_bucket text,
  add column if not exists storage_path text,
  add column if not exists storage_object_version text;

update public.documents
set storage_provider = 'google_drive'
where gdrive_file_id is not null
  and storage_provider is null;

alter table public.documents
  alter column storage_provider set default 'supabase';

create index if not exists idx_documents_storage_provider on public.documents (storage_provider);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portal-documents',
  'portal-documents',
  false,
  26214400,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
