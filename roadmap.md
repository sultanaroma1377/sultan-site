# Netlify browser-only migration
- [ ] Replace all application server calls with public-client Auth, RLS queries and database RPCs.
- [ ] Secure admin roles, customer data, checkout totals, public reviews and media uploads.
- [ ] Configure static Netlify delivery and retain bundled fonts.
- [ ] Verify customer and admin flows and authorization regression tests.
- [ ] Assign initial admin role after the owner supplies their account email.
- [ ] Verify live Netlify deployment and OTP delivery; requires redeployment and hosted email template configuration.

# Netlify Gmail OTP
- [x] Add server-only SMTP send and HMAC verify functions with regression tests.
- [x] Connect signup OTP requests and exchange verified proof for a real Auth session.
- [ ] Verify real SMTP delivery on Netlify; waits on server-only Gmail credentials, OTP_SECRET and redeployment.
- [x] Add Cloud session issuance with independent Netlify verification and single-use proof protection.
- [ ] Verify live OTP-to-session handoff after publishing the Cloud endpoint and deploying Netlify functions.

# Checkout and session update
- [x] Add a fixed India country field to delivery addresses.
- [x] Add ₹80 shipping to checkout and server-validated order totals.
- [x] Verify customer login persists after reopening the site (mocked account session across a browser restart).
