# Netlify browser-only migration
- [ ] Replace all application server calls with public-client Auth, RLS queries and database RPCs.
- [ ] Secure admin roles, customer data, checkout totals, public reviews and media uploads.
- [ ] Configure static Netlify delivery and retain bundled fonts.
- [ ] Verify customer and admin flows and authorization regression tests.
- [ ] Assign initial admin role after the owner supplies their account email.
- [ ] Verify live Netlify deployment and OTP delivery; requires redeployment and hosted email template configuration.

# Netlify Gmail OTP
- [x] Add server-only SMTP send and HMAC verify functions with regression tests.
- [x] Connect signup OTP requests and retain authenticated-account confirmation.
- [ ] Verify real SMTP delivery on Netlify; waits on server-only Gmail credentials, OTP_SECRET and redeployment.
- [ ] Make Gmail proof authoritative for account creation; requires an authentication backend integration, not a client success flag.
