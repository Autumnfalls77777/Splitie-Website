export { GITHUB_URL, RELEASES_URL } from '../release';

// The website build resolves these public values together from one GitHub release.
export const APK_URL = process.env.SPLITIE_APK_URL!;
export const SHA256 = process.env.SPLITIE_SHA256!;
export const APK_VERSION = process.env.SPLITIE_APK_VERSION!;
export const APK_DATE = process.env.SPLITIE_APK_DATE!;

/** Support / privacy / bug reports. */
export const CONTACT_EMAIL = 'prabaljaiswal69420@gmail.com';

/**
 * Contact details shown in the Support section.
 * Placeholders for now — swap these for the live support channels before launch.
 */
export const SUPPORT_EMAIL = 'support@splitie.xyz';
export const SUPPORT_PHONE = '+91 90000 00000';
export const SUPPORT_HOURS = 'Mon–Fri · 9:00–18:00 IST';
