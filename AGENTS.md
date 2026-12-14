<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep Google Sheets parsing and SKU-based merges in a browser-safe pure helper with regression tests so both import modes share consistent updates without cloud dependencies.
- Keep Eco SKUs as individual stored records with parent metadata; group them for browsing while retaining exact SKU IDs in carts, favorites, carousel links and order snapshots.
- Normalize legacy Eco parent metadata on store hydration and writes using SKU/name size information even without current size settings, so saved sizes cannot revert to separate perfume listings.
- Save site and sheet settings on change through the shared store; Cloud is authoritative, so the browser copy omits embedded data-URL images and a full browser storage never blocks a change.
- Storefront reads products and safe storefront settings directly through the generated browser client; product writes target individual rows after server-verified admin credentials, with purchase costs in a separate locked table to prevent public financial disclosure.
- Diff product writes against the last confirmed snapshot and serialize saves; this prevents unrelated catalog changes and concurrent edits from deleting other SKUs.
- Do not persist catalog products in browser storage; Cloud is authoritative and embedded size photos can exceed browser quotas.
- Legacy username accounts retain hashed passwords and locked cookie sessions; Auth-owned customer accounts use verified Auth identities, never supplied IDs, to isolate shopping activity.
- Persist Auth-owned shopping through identity-scoped Cloud functions and public-client queries; retain legacy admin activity checks, validate checkout totals online, and exclude private shopping from browser persistence.
- Store reviews by perfume parent identity in order JSON and aggregate once per order; this shares stars and text across sizes while retaining purchased SKU ownership checks.
- Parse external scanner keyboard input with a browser-safe helper and debounce complete QR payloads; dispatch scanning must not request camera access.
- Keep address-label drawing in a shared browser-safe PDF helper so single and combined print/download layouts stay consistent.
- Keep profit calculations in a tested browser-safe helper, snapshot purchase costs at checkout, and store adjustments in a session-protected private shop-data row so historical profit is stable and financial settings never enter the public catalog.
- Resolve public review usernames server-side from the owning customer account, never from customer-submitted identity, so review attribution is trustworthy.
- Keep expandable customer order summaries and their progress display in a dedicated component so order details remain hidden until opened.
- Define global themes in Tailwind v4's CSS-first entry and reuse semantic gradient utilities in shared controls; a root-mounted theme switch persists only the viewer's display preference so Admin and customer pages stay consistent without changing shop data.
- Normalize exact legacy sample content in a tested browser-safe helper on store hydration and writes so local and online catalog reads stay blank without removing merchant-edited content.
- Bridge verified Cloud Auth customer identities to locked shopping accounts by a unique auth-user UUID, never by supplied emails or IDs; preserve separate legacy username and admin sessions to avoid linking unrelated accounts.
- Queue scanner payloads in a tested browser-safe helper without disabling input during writes, so consecutive scans dispatch without clicks or lost input.
- Product-owned images override size-shared images and survive sheet merges; parent-photo edits update only that perfume's stored SKUs.

- Keep Netlify SMTP code outside src and read Gmail/HMAC credentials only inside function handlers; HMAC email challenges never substitute for an authenticated account session.

- Exchange external Gmail OTP proof only at the Cloud public session endpoint, independently reverify it with the fixed Netlify verifier and consume a database fingerprint before minting Auth tokens; this prevents browser-flag bypass and code replay.
- Auth-owned customer sync and username changes use the public client with identity-scoped database functions; this lets Netlify customers use real Auth sessions without cross-origin legacy cookies.
- Admin usernames and PBKDF2 password hashes live in the policy-less `admin_accounts` table, checked only by the Cloud endpoints /api/public/admin-login and /api/public/admin-accounts; each admin gets a hidden Auth identity (never a customer email) carrying the user_roles admin role so browser-api RLS reads/writes keep working on Netlify static hosting.
- Forgot-password resolves usernames to emails only inside /api/public/otp-reset and sets the password after Netlify Gmail proof verification, so emails are never exposed to visitors.
- Cloud worker fetches to Netlify must not pass `cache` or `redirect: 'error'`; Workers reject them.
- Admin data access uses the in-memory `adminDb()` client (src/lib/admin-client.ts), never the persisted customer client, so admin logins are not remembered and cannot replace a customer session.
- Sign-up and reset passwords are set server-side for the OTP-proven email after the code is consumed; a refused password releases the code so the customer can retry.
- Site designs are token overrides under `.theme-luxe` in src/styles.css, chosen in Admin as the shop setting `site.theme`, cached per browser for a pre-paint script and applied by src/lib/theme.ts; components keep semantic tokens so both designs stay in sync.
- Keep images the storefront needs (home background, icons) as bundled files or files in public/, not Lovable CDN pointers; the Netlify copy of the site cannot serve CDN pointer URLs.
- Render the business name through the shared BrandName component (optional half-size second line from site settings); About us text lives in site settings and shows at /about, so name and page copy stay consistent across header, home and footer.
- The home page's floating calendar box and /calendar page read site.calendarImage; the picture is fetched to a file before the click because stored photo links are cross-origin and phones drop late downloads.
