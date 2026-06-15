-- Tighten EXECUTE on SECURITY DEFINER functions so they aren't exposed as
-- public PostgREST RPCs.

-- The trigger function fires from the table trigger regardless of EXECUTE
-- grants, so no role needs to be able to call it directly.
revoke execute on function public.providers_protect_columns() from public;

-- is_admin() is only consumed by authenticated RLS policies. Remove the broad
-- default grant (which let anon call it via RPC) and grant it back to
-- authenticated only.
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
