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

# Sign-up steps, sessions and themes
- [x] Sign-up asks for username and password after the code is verified.
- [x] Forgot password verifies the code before asking for the new password; reusing the current password is accepted.
- [x] Customers stay remembered; admin logins are not remembered.
- [x] Footer radio buttons switch between the new and old theme.
- [x] Passwords need only 6 characters; the leaked-password check is off at the owner's request.

# Coupons and Orders link
- [x] Apply button at checkout that checks the coupons saved at that moment.
- [x] Amount or percentage coupon type in Admin, honoured when the order is placed.
- [x] Orders link before About us in the top strip.

# About us text formatting
- [x] Add selected-text font and size controls with six fonts including Yuzarsif.
- [x] Preserve existing text and store formatting with site settings; show a shared safe preview and public page.
- [x] Verify formatting, editing and public rendering with six regression tests and isolated browser checks at desktop/mobile sizes.

# Order price and coupon details
- [x] Preserve validated coupon details and discount amount on new orders in both checkout paths.
- [x] Show shared full price breakdown in Admin and customer orders with honest legacy fallback.
- [x] Check regression tests and both order displays (isolated browser responses; real checkout not exercised).

# Admin login limit and customer deletion
- [x] Delete customer button in Admin → Customers (account and sign-in removed, orders kept as the owner chose).
- [x] Limit of two wrong admin logins per minute: declined by the owner (lock-out risk); not built.

# One page calendar 2027
- [x] Floating box on the home page opening a calendar page with Download and Share; image uploaded in Admin → Site.
- [x] Restore the home floating link and verify Share sends only the page URL, including the copy-link fallback (browser check with and without a test image, plus phone-size visibility).
- [x] Admin → Visitors tab: browser ID, username once signed up/logged in, device, visit count, first/last visit

# Calendar and admin visitor update
- [x] Restore always-visible floating calendar link.
- [x] Move admin panel to /ad12mi34n and update path checks; /admin shows Page not found without redirecting.
- [x] Record admin sign-in attempts securely and show count, last time, username and outcome in Visitors.
- [x] Verify calendar desktop/phone, new admin URL, real failed-login recording and role protections; Visitors display checked with isolated responses.

# Republic Day bottle sharing
- [x] Add Admin Site choice without changing the existing bottle.
- [x] Integrate the uploaded Republic Day animation and personalized Share links.
- [x] Verify Admin selection/save with isolated responses, personalized greeting/link sharing, and calendar visibility at desktop/phone sizes. Real device share menu and graphics smoothness are not tested.

# Bottle selection saving
- [x] Wait for Admin hydration before allowing settings edits; confirm online saves instead of showing premature success.
- [x] Check bottle selection survives reload and failed saves show an error, with isolated browser requests and synchronization regression tests.

# Razorpay payment popup
- [x] Admin Payment tab: Razorpay checkbox (payment link removed).
- [x] Checkout fee line, popup with public key, order saved as paid with Payment ID, Order Confirmed screen.
- [ ] Owner: add VITE_RAZORPAY_KEY_ID on Netlify (and send the key ID for the Lovable copy) and make one real test payment.
