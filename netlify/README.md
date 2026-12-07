# Gmail OTP functions

Netlify discovers `netlify/functions/send-otp.js` and `verify-otp.js`. These ESM functions run on Netlify's Node runtime. They are deliberately not imported by the app's Worker server or browser bundle.

Configure the following private environment variables in Netlify for the Functions scope, then redeploy:
- `GMAIL_USER`: the Gmail sender address.
- `GMAIL_APP_PASSWORD`: its Google App Password (not the normal account password).
- `OTP_SECRET`: a securely provisioned private HMAC signing secret.

Do not prefix any of these with `VITE_`, commit them, or put them in the Admin UI. They are not automatically copied from Lovable Cloud to Netlify.

`POST /.netlify/functions/send-otp` accepts `{ "email": "customer@example.com" }` and returns only `success`, the HMAC `token`, and `expiresAt`. The code is sent by email.

`POST /.netlify/functions/verify-otp` accepts the email, entered code as `otp`, token, and expiry. A matching code expires after ten minutes. It returns `{ "verified": true }`, not a login session.

## Account verification boundary

The signup screen uses these endpoints, stores the challenge in component state, and then calls the existing public Auth client to register. Email confirmation remains enabled: an unconfirmed registration stays signed out and displays instructions to confirm the separate account email. Custom Gmail verification does not silently auto-confirm an Auth account. The username is submitted as account metadata; the existing required username-selection flow remains authoritative for the shopping account.

Immediate account creation/sign-in based exclusively on the Gmail HMAC proof is **not implemented**. It requires a trusted integration with the authentication provider which verifies the proof again server-side and issues a real account session. A frontend `verified` boolean cannot provide that authority. Existing customer shopping synchronization and other unfinished browser-only migration tasks are not converted by these functions.

These stateless challenges do not record attempt counts, invalidate prior codes on resend, or consume tokens after use. Protect the anonymous email and verification endpoints against abuse before launch. Do not disable hosted account confirmation to treat this UI gate as an authentication boundary.

## Checks

`bun test netlify/tests/otp.test.js` tests SMTP configuration with a stubbed mailer, signature normalization, ten-minute expiry, incorrect codes, altered recipients/tokens/expiry, and malformed input. It sends no mail. Browser checks used mocked Netlify responses and a mocked registration response; real SMTP delivery and deployed Netlify routing still require credentials and redeployment.
