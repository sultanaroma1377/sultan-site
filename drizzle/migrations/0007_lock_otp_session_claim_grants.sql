REVOKE ALL ON public.otp_session_claims FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.otp_session_claims TO service_role;