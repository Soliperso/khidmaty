-- Admins need to SELECT all providers (incl. pending/rejected) to moderate.
-- The earlier admin policies only covered insert/update/delete; without a
-- select policy the admin dashboard could only see approved profiles.
create policy "admin read providers" on public.providers
  for select to authenticated using (public.is_admin());
