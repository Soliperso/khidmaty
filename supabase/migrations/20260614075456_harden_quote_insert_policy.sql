-- Harden the public quote-submission policy.
-- Replaces the always-true INSERT check with real constraints so the public
-- (anon/authenticated) can only create genuine 'new' leads and cannot spoof
-- the status or insert empty rows. Leads remain unreadable to the public.

drop policy if exists "public submit quote" on public.quote_requests;

create policy "public submit quote" on public.quote_requests
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and length(btrim(customer_name)) between 2 and 120
    and length(btrim(phone))         between 6 and 30
    and length(btrim(description))   >= 10
  );
