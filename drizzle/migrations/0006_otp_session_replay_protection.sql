CREATE TABLE public.otp_session_claims (
  proof_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.otp_session_claims TO service_role;
ALTER TABLE public.otp_session_claims ENABLE ROW LEVEL SECURITY;
CREATE INDEX otp_session_claims_expiry_idx ON public.otp_session_claims(expires_at);
COMMENT ON TABLE public.otp_session_claims IS 'Service-only replay protection for externally verified Gmail OTP sessions; contains no raw codes, email addresses, passwords or session tokens.';