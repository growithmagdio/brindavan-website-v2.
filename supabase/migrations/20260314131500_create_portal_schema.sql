create extension if not exists pgcrypto with schema extensions;

create type public.user_role as enum ('client', 'staff', 'admin');
create type public.document_category as enum (
  'bank_statements',
  'receipts',
  'tax_documents',
  'contracts',
  'correspondence',
  'other'
);
create type public.document_status as enum ('uploaded', 'reviewed', 'archived');
create type public.audit_action as enum (
  'upload',
  'download',
  'delete',
  'view',
  'request_created',
  'request_fulfilled'
);

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.user_role not null default 'client',
  phone text,
  client_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default extensions.gen_random_uuid(),
  company_name text not null,
  uen text,
  contact_email text not null,
  contact_phone text,
  assigned_staff_id uuid references public.users (id),
  gdrive_folder_id text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users
  add constraint fk_users_client
  foreign key (client_id) references public.clients (id) on delete set null;

create table public.documents (
  id uuid primary key default extensions.gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  filename text not null,
  original_filename text not null,
  category public.document_category not null default 'other',
  gdrive_file_id text not null,
  gdrive_link text,
  file_size bigint,
  mime_type text,
  status public.document_status not null default 'uploaded',
  uploaded_by uuid not null references public.users (id),
  notes text,
  year integer not null default (extract(year from now())::integer),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_trail (
  id uuid primary key default extensions.gen_random_uuid(),
  action public.audit_action not null,
  document_id uuid references public.documents (id) on delete set null,
  user_id uuid not null references public.users (id),
  client_id uuid references public.clients (id),
  ip_address inet,
  user_agent text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table public.document_requests (
  id uuid primary key default extensions.gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  category public.document_category not null,
  message text,
  requested_by uuid not null references public.users (id),
  due_date date,
  fulfilled boolean not null default false,
  fulfilled_at timestamptz,
  fulfilled_document_id uuid references public.documents (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_documents_client_id on public.documents (client_id);
create index idx_documents_category on public.documents (category);
create index idx_documents_year on public.documents (year);
create index idx_documents_uploaded_by on public.documents (uploaded_by);
create index idx_documents_created_at on public.documents (created_at desc);
create index idx_audit_trail_document_id on public.audit_trail (document_id);
create index idx_audit_trail_user_id on public.audit_trail (user_id);
create index idx_audit_trail_created_at on public.audit_trail (created_at desc);
create index idx_document_requests_client_id on public.document_requests (client_id);
create index idx_document_requests_fulfilled on public.document_requests (fulfilled);
create index idx_clients_company_name on public.clients (company_name);
create index idx_users_role on public.users (role);
create index idx_users_client_id on public.users (client_id);

alter table public.users enable row level security;
alter table public.clients enable row level security;
alter table public.documents enable row level security;
alter table public.audit_trail enable row level security;
alter table public.document_requests enable row level security;

create or replace function public.get_user_role()
returns public.user_role
language sql
security definer
set search_path = public
stable
as $$
  select role
  from public.users
  where id = auth.uid()
$$;

create or replace function public.get_user_client_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select client_id
  from public.users
  where id = auth.uid()
$$;

create policy "Users can view own profile" on public.users
  for select
  using (id = auth.uid() or public.get_user_role() in ('staff', 'admin'));

create policy "Clients view own company" on public.clients
  for select
  using (id = public.get_user_client_id() or public.get_user_role() in ('staff', 'admin'));

create policy "Staff can manage clients" on public.clients
  for all
  using (public.get_user_role() in ('staff', 'admin'));

create policy "Clients view own documents" on public.documents
  for select
  using (client_id = public.get_user_client_id() or public.get_user_role() in ('staff', 'admin'));

create policy "Authenticated users can upload" on public.documents
  for insert
  with check (auth.uid() is not null);

create policy "Staff can manage documents" on public.documents
  for all
  using (public.get_user_role() in ('staff', 'admin'));

create policy "Staff view audit trail" on public.audit_trail
  for select
  using (public.get_user_role() in ('staff', 'admin'));

create policy "System can insert audit" on public.audit_trail
  for insert
  with check (auth.uid() is not null);

create policy "Clients view own requests" on public.document_requests
  for select
  using (client_id = public.get_user_client_id() or public.get_user_role() in ('staff', 'admin'));

create policy "Staff can manage requests" on public.document_requests
  for all
  using (public.get_user_role() in ('staff', 'admin'));

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at_users
  before update on public.users
  for each row execute function public.update_updated_at();

create trigger set_updated_at_clients
  before update on public.clients
  for each row execute function public.update_updated_at();

create trigger set_updated_at_documents
  before update on public.documents
  for each row execute function public.update_updated_at();

create trigger set_updated_at_document_requests
  before update on public.document_requests
  for each row execute function public.update_updated_at();
