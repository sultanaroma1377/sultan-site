CREATE TABLE public.admin_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL UNIQUE CHECK (username = lower(btrim(username)) AND char_length(username) BETWEEN 3 AND 30),
  password_hash text NOT NULL,
  auth_user_id uuid UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_accounts TO service_role;
ALTER TABLE public.admin_accounts ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.admin_accounts IS 'Admin usernames and hashed passwords. No policies: reachable only by the server endpoints.';

INSERT INTO public.admin_accounts(username, password_hash)
SELECT DISTINCT ON (lower(btrim(a->>'username'))) lower(btrim(a->>'username')), a->>'password'
FROM public.shop_data, jsonb_array_elements(data->'admins') a
WHERE key = 'private' AND (a->>'password') LIKE 'pbkdf2:%' AND char_length(btrim(a->>'username')) BETWEEN 3 AND 30
ON CONFLICT (username) DO NOTHING;

DELETE FROM public.user_roles WHERE role = 'admin';
REVOKE EXECUTE ON FUNCTION public.manage_admin(text, boolean) FROM authenticated, anon, public;
REVOKE EXECUTE ON FUNCTION public.list_admins() FROM authenticated, anon, public;
COMMENT ON FUNCTION public.manage_admin(text, boolean) IS 'DEPRECATED: replaced by admin_accounts';
COMMENT ON FUNCTION public.list_admins() IS 'DEPRECATED: replaced by admin_accounts';