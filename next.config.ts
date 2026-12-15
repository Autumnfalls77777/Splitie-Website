import type { NextConfig } from 'next';
import { getLatestRelease } from './release';

export default async function nextConfig(): Promise<NextConfig> {
  // Resolve before static rendering so Next's persistent fetch cache cannot
  // reuse metadata from a previous release. Only expose public asset fields.
  const release = await getLatestRelease();
  return {
    env: {
      SPLITIE_APK_URL: release.apkUrl,
      SPLITIE_SHA256: release.sha256,
      SPLITIE_APK_VERSION: release.version,
      SPLITIE_APK_DATE: release.date,
    },
    output: 'export',
    images: {
      unoptimized: true,
    },
    trailingSlash: true,
    turbopack: {
      root: process.cwd(),
    },
  };
}
