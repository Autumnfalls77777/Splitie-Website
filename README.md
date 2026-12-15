# Splitie website

Next.js exports the marketing site into `out/`. A Cloudflare Worker serves trip summaries and verified app associations. Deploy the Worker and assets together on splitie.xyz.

## Configure and deploy

1. Apply Splitie's Supabase migrations through 20261218000000. Set Worker secrets `SUPABASE_URL` (no trailing slash) and `SUPABASE_PUBLISHABLE_KEY` using `npx wrangler secret put NAME`. Use the public client key only. For local Wrangler development, put these in ignored `.dev.vars`.
2. Set `APPLE_TEAM_ID` to the signing team's ten-character ID. Until configured the Apple association has no destinations. The Android certificate in wrangler.jsonc came from the signed APK with SHA-256 starting 2a83f521. When rotating keys, list certificate fingerprints separated by commas. Only include trusted release keys on production.
3. Run `npm ci`, `node --test worker.test.mjs`, `npm run build` and `npx wrangler dev`. Test a real enabled token, a revoked token and a signed-out browser. Deploy with `npx wrangler deploy`. Confirm DNS routes splitie.xyz to this Worker including /.well-known, /api/public/trips and /t.
4. Check both association URLs return JSON with status 200 over HTTPS without redirects. Rebuild the native app after changing associations.

## Sharing

GET /api/public/trips/{token} returns a sanitized summary. Transfer indices refer to the returned members array. GET /t/{token} renders the same data with Open Graph metadata. Both use the public read-only RPC without forwarding session cookies, and share a per-IP limit of 60 requests per minute per Cloudflare location. Responses use no-store so revoked links fail on subsequent requests. Messaging services may independently cache previews.

The download button opens the website's APK download page. There is no store listing. Never put real share URLs in public issue reports or fixtures.
