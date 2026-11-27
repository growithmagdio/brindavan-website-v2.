alter type public.document_status add value if not exists 'deleted';

drop policy if exists "Authenticated users can upload" on public.documents;
create policy "Clients and staff can upload authorized documents" on public.documents
  for insert
  with check (
    auth.uid() = uploaded_by
    and (
      client_id = public.get_user_client_id()
      or public.get_user_role() in ('staff', 'admin')
    )
  );

drop policy if exists "System can insert audit" on public.audit_trail;
create policy "Authenticated users can insert own audit events" on public.audit_trail
  for insert
  with check (
    auth.uid() is not null
    and (
      user_id = auth.uid()
      or public.get_user_role() in ('staff', 'admin')
    )
  );
