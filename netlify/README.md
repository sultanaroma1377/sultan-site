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

The signup screen verifies the code on Netlify, then posts the same proof to `https://sultanalmisk.lovable.app/api/public/otp-session` from sultanalmisk.com (the preview uses the local route).

The Cloud endpoint independently calls the fixed Netlify verifier, rejects expired/invalid proofs, consumes a single-use fingerprint, and generates/exchanges an Auth magic-link token internally. No magic-link email is sent. The response contains only the actual access/refresh session, never an internal password. The frontend installs that session and the existing mandatory unique-username prompt appears for new accounts.

Normal public signup confirmation remains enabled; only valid Gmail proofs receive this trusted session exchange. Existing email/password login is retained and customers can also select “Sign in with email code”. Customer shopping synchronization, username writes, checkout, and review submissions use the public client with identity-scoped database permissions. Legacy admin flows are unchanged.

## Deployment order

1. Publish the Lovable app so `/api/public/otp-session` is available on `https://sultanalmisk.lovable.app`.
2. Deploy these Netlify functions and frontend to sultanalmisk.com with the three server-only variables above.
3. Verify one real email code through automatic sign-in and mandatory username selection. Netlify never receives the Cloud private database key or needs a copy of OTP_SECRET in Cloud: Cloud rechecks proofs directly with the fixed HTTPS verifier.

Netlify's stateless verification endpoint does not record attempt counts or invalidate prior codes on resend. Cloud consumes successful proofs before issuing sessions and cleans up expired fingerprints on sign-ins. Protect the anonymous email endpoints against abuse before launch. Do not disable global account confirmation.

## Checks

`bun test netlify/tests/otp.test.js` tests SMTP configuration with a stubbed mailer, signature normalization, ten-minute expiry, incorrect codes, altered recipients/tokens/expiry, and malformed input. It sends no mail. Browser checks use mocked Netlify responses and Auth sessions; real SMTP delivery and deployed Netlify routing still require credentials and redeployment.
