-- Link quote requests to a customer account (optional — anonymous quotes still
-- allowed). A logged-in customer's submission carries their id so they can see
-- their own history; admins still see everything.

alter table public.quote_requests
  add column customer_id uuid references auth.users (id) on delete set null;

create index quote_requests_customer_idx on public.quote_requests (customer_id);

-- Rebuild the insert policy: still anon-friendly, but a customer_id, when set,
-- must be the caller's own id (no spoofing someone else's history).
drop policy "public submit quote" on public.quote_requests;
create policy "submit quote" on public.quote_requests
  for insert to anon, authenticated
  with check (
    status = 'new'
    and length(btrim(customer_name)) between 2 and 120
    and length(btrim(phone))         between 6 and 30
    and length(btrim(description))   >= 10
    and (customer_id is null or customer_id = auth.uid())
  );

-- A customer can read their own submitted requests.
create policy "customer read own quotes" on public.quote_requests
  for select to authenticated using (customer_id = auth.uid());
