CREATE OR REPLACE FUNCTION public.account_exists(account_email text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = lower(trim(account_email)));
$$;
REVOKE EXECUTE ON FUNCTION public.account_exists(text) FROM public;
GRANT EXECUTE ON FUNCTION public.account_exists(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.account_user_id(account_email text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM auth.users WHERE lower(email) = lower(trim(account_email)) LIMIT 1;
$$;
REVOKE EXECUTE ON FUNCTION public.account_user_id(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_user_id(text) TO service_role;