CREATE TABLE public.site_visitors (
  id uuid PRIMARY KEY,
  customer_account_id uuid REFERENCES public.customer_accounts(id) ON DELETE SET NULL,
  device text NOT NULL DEFAULT '',
  visit_count integer NOT NULL DEFAULT 1,
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX site_visitors_customer_account_id_idx ON public.site_visitors (customer_account_id);
CREATE INDEX site_visitors_last_seen_idx ON public.site_visitors (last_seen DESC, id);
GRANT SELECT ON public.site_visitors TO authenticated;
GRANT ALL ON public.site_visitors TO service_role;
ALTER TABLE public.site_visitors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read visitors" ON public.site_visitors FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE FUNCTION public.record_site_visit(visitor_id uuid, device_info text, new_visit boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE acct uuid;
BEGIN
  IF auth.uid() IS NOT NULL THEN
    SELECT id INTO acct FROM public.customer_accounts WHERE auth_user_id = auth.uid();
  END IF;
  INSERT INTO public.site_visitors (id, customer_account_id, device)
  VALUES (visitor_id, acct, left(coalesce(device_info, ''), 120))
  ON CONFLICT (id) DO UPDATE SET
    visit_count = public.site_visitors.visit_count + CASE WHEN new_visit THEN 1 ELSE 0 END,
    last_seen = now(),
    device = EXCLUDED.device,
    customer_account_id = coalesce(acct, public.site_visitors.customer_account_id);
END $$;
REVOKE ALL ON FUNCTION public.record_site_visit(uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_site_visit(uuid, text, boolean) TO anon, authenticated, service_role;