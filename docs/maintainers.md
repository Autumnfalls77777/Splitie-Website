# Splitie website

Next.js exports the marketing site into `out/`. A Cloudflare Worker serves trip summaries and verified app associations. Deploy the Worker and assets together on splitie.xyz.

## Android releases

Publish a stable GitHub release with a tag such as `v1.0.2` and an asset named `splitie.apk`.
All download buttons use /download, which streams GitHub’s latest release asset via the Cloudflare Worker
on every request. A missing APK breaks the download without falling back to older releases.
Rebuild and deploy after publication to refresh the static changelog and version metadata.
If GitHub is unreachable or the asset or digest is missing, the build stops. Fix the
release or retry the build. Optional notes in `src/updates.ts` only affect the changelog.

## Configure and deploy

1. Apply Splitie's Supabase migrations through 20261219000000. Set Worker secrets `SUPABASE_URL` (no trailing slash) and `SUPABASE_PUBLISHABLE_KEY` using `npx wrangler secret put NAME`. Use the public client key only. For local Wrangler development, put these in ignored `.dev.vars`.
2. Set `APPLE_TEAM_ID` to the signing team's ten-character ID. Until configured the Apple association has no destinations. The Android certificate in wrangler.jsonc came from the signed APK with SHA-256 starting 2a83f521. When rotating keys, list certificate fingerprints separated by commas. Only include trusted release keys on production.
3. Run `npm ci`, `node --test worker.test.mjs release.test.mjs`, `npm run build` and `npx wrangler dev`. Test a real enabled token, a revoked token and a signed-out browser. Deploy with `npx wrangler deploy`. Confirm DNS routes splitie.xyz to this Worker including /.well-known, /api/public/trips and /t.
4. Check both association URLs return JSON with status 200 over HTTPS without redirects. Rebuild the native app after changing associations.

## Sharing

GET /api/public/trips/{token} returns a sanitized summary. Transfer indices refer to the returned members array. GET /t/{token} renders the same data with Open Graph metadata. Both use the public read-only RPC without forwarding session cookies, and share a per-IP limit of 60 requests per minute per Cloudflare location. Responses use no-store so revoked links fail on subsequent requests. Messaging services may independently cache previews.

The Get the app button opens https://www.splitie.xyz. Keep /t/* on the Worker and remove redirects to /open/ from any other routing layer. There is no store listing. Never put real share URLs in public issue reports or fixtures.

## Deploy from the nested app checkout

Run these commands from the website repository when the app's eas.json is two directories above it. The pipe passes only the two public client values to Wrangler. Never substitute a service role key.

```bash
npx wrangler login
npm ci
npm run build
node -e 'const e=require("../../eas.json").build["release-apk"].env; const key=e.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY; if (!key.startsWith("sb_publishable_")) throw Error("Expected a publishable key"); console.log(JSON.stringify({SUPABASE_URL:new URL(e.EXPO_PUBLIC_SUPABASE_URL).origin,SUPABASE_PUBLISHABLE_KEY:key}))' | npx wrangler secret bulk
npx wrangler deploy
```

An invalid trip URL should return a 404 page with no Location header. An active URL stays on /t/{token} and serves HTML, even without JavaScript. Older summaries render balances until the expense detail migration is applied. The /open/ page cannot recover a token already lost by a redirect.
