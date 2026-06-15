-- Approved providers can read quote requests that match their trade and wilaya
-- (their lead pool). Pending/rejected providers see nothing here; admins keep
-- their full read via the existing policy.
create policy "provider read matching leads" on public.quote_requests
  for select to authenticated
  using (
    exists (
      select 1 from public.providers p
      where p.owner_id = auth.uid()
        and p.status = 'approved'
        and p.category_id = quote_requests.category_id
        and (quote_requests.wilaya_id is null or p.wilaya_id = quote_requests.wilaya_id)
    )
  );
