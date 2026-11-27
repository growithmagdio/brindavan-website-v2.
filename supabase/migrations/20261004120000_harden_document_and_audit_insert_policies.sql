-- Client-role inserts previously only had to match their own client_id, so a client
-- could create a document row pointing at another client's storage object and then
-- download it through the service-role storage provider. Pin client-created rows to
-- their own storage prefix and keep audit rows scoped to the actor and their client.

drop policy if exists "Clients and staff can upload authorized documents" on public.documents;
create policy "Clients and staff can upload authorized documents" on public.documents
  for insert
  with check (
    auth.uid() = uploaded_by
    and (
      public.get_user_role() in ('staff', 'admin')
      or (
        client_id = public.get_user_client_id()
        and status = 'uploaded'
        and storage_provider = 'supabase'
        and storage_bucket = 'portal-documents'
        and storage_path like 'client/' || client_id::text || '/%'
        and position('..' in storage_path) = 0
        and gdrive_file_id is null
        and gdrive_link is null
        and exists (
          select 1
          from public.clients c
          where c.id = client_id
            and c.is_active
        )
      )
    )
  );

drop policy if exists "Authenticated users can insert own audit events" on public.audit_trail;
create policy "Authenticated users can insert own audit events" on public.audit_trail
  for insert
  with check (
    user_id = auth.uid()
    and (
      public.get_user_role() in ('staff', 'admin')
      or (
        client_id = public.get_user_client_id()
        and action in ('upload', 'download', 'view', 'request_fulfilled')
        and (
          document_id is null
          or exists (
            select 1
            from public.documents d
            where d.id = document_id
              and d.client_id = audit_trail.client_id
          )
        )
      )
    )
  );
