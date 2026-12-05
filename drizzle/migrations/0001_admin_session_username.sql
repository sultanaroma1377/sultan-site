ALTER TABLE public.shop_sessions ADD COLUMN IF NOT EXISTS admin_username text;
DELETE FROM public.shop_sessions WHERE is_admin = true;