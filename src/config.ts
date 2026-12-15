/**
 * Single source of truth for everything the public site links to or shows.
 *
 * These values are public by design: they point at a downloadable APK and a
 * public releases page. Keep secrets (server keys, tokens, private URLs) out
 * of this file — this repository is public.
 */

/** Direct link to the latest signed APK asset. */
export const APK_URL =
  'https://github.com/Autumnfalls77777/Splitie-Website/releases/latest/download/splitie.apk';

/** SHA-256 of the exact APK served at APK_URL. Lowercase hex, 64 characters. */
export const SHA256 = '8e496ef51f896d79e43d4332c931c437339c3f9594bb15a4479978f1012c2574';

/** Public releases page for the site repo (the app repo itself is private). */
export const GITHUB_URL = 'https://github.com/Autumnfalls77777/Splitie-Website';

/** Public releases list. */
export const RELEASES_URL = `${GITHUB_URL}/releases`;

/** Support / privacy / bug reports. */
export const CONTACT_EMAIL = 'prabaljaiswal69420@gmail.com';

/**
 * Contact details shown in the Support section.
 * Placeholders for now — swap these for the live support channels before launch.
 */
export const SUPPORT_EMAIL = 'support@splitie.xyz';
export const SUPPORT_PHONE = '+91 90000 00000';
export const SUPPORT_HOURS = 'Mon–Fri · 9:00–18:00 IST';
