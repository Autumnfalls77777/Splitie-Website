# Splitie website

Static Next.js site for the Splitie marketing page and public trip links.

## Cloudflare deployment

This repo deploys as a Worker with static assets. It is not an OpenNext app.

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Root directory:** repo root
- **Framework preset:** None (do not choose Next.js/OpenNext)
- **Output:** `./out`, configured in `wrangler.jsonc`

`wrangler.jsonc` intentionally has no `main` entrypoint. Cloudflare serves the
static export from `out/`. Keeping a Wrangler config in the repo also prevents
Wrangler from auto-configuring the project for OpenNext.

## Share links

`public/_redirects` proxies `/t/*` to `/open` with a 200 status so the page can
read the token from the URL. The fallback lives at `/open` rather than `/t` so
the proxy target cannot match the share-link rule again. `public/_headers` sets
`application/json` for `.well-known/assetlinks.json`.

## Android App Links

1. Build a new APK/AAB after the `intentFilters` entry in `app.json` lands.
   App Links are native config, so they do not ship over the air.
2. Get the signing certificate fingerprint:

   ```bash
   eas credentials
   ```

   Choose Android → the `release-apk` profile → **Keystore** and copy the
   **SHA-256 certificate fingerprint**.
3. Paste it into `public/.well-known/assetlinks.json`, replacing
   `REPLACE_WITH_SHA256_FINGERPRINT_FROM_EAS_CREDENTIALS`. Keep the colons and
   use uppercase hex.
4. Deploy the site, then verify:

   ```bash
   curl -i https://splitie.xyz/.well-known/assetlinks.json
   adb shell am start -a android.intent.action.VIEW -d "https://splitie.xyz/t/test"
   ```

   Cloudflare serves `.json` as `application/json` without a redirect.

Until the new build is installed, the page's **Open in Splitie** button still
opens the app through the `splitie://t/<token>` scheme, which the current
release already supports.
