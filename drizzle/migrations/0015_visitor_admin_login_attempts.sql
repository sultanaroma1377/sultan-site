ALTER TABLE public.site_visitors ADD COLUMN admin_attempt_count integer NOT NULL DEFAULT 0, ADD COLUMN last_admin_attempt timestamptz, ADD COLUMN last_admin_username text, ADD COLUMN last_admin_result text;
CREATE FUNCTION public.record_admin_login_attempt(visitor_id uuid, device_info text, attempted_username text, attempt_result text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF attempt_result NOT IN ('success','failed','unavailable') THEN RAISE EXCEPTION 'Invalid outcome'; END IF;
 INSERT INTO public.site_visitors(id,device,visit_count,admin_attempt_count,last_admin_attempt,last_admin_username,last_admin_result)
 VALUES(visitor_id,left(coalesce(device_info,''),120),0,1,now(),left(coalesce(attempted_username,''),30),attempt_result)
 ON CONFLICT(id) DO UPDATE SET admin_attempt_count=public.site_visitors.admin_attempt_count+1,last_admin_attempt=now(),last_admin_username=EXCLUDED.last_admin_username,last_admin_result=EXCLUDED.last_admin_result,last_seen=now(),device=EXCLUDED.device;
END $$;
REVOKE ALL ON FUNCTION public.record_admin_login_attempt(uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_admin_login_attempt(uuid,text,text,text) TO service_role;