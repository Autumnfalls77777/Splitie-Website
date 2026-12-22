const REPOSITORY = 'Autumnfalls77777/Splivia-Website';
export const GITHUB_URL = `https://github.com/${REPOSITORY}`;
export const RELEASES_URL = `${GITHUB_URL}/releases`;

type GitHubRelease = {
  tag_name: string;
  published_at: string;
  assets: { name: string; state: string; digest?: string | null }[];
};

type Release = {
  version: string;
  date: string;
  apkUrl: string;
  sha256: string;
};

/** Used by the static fallback and the live release endpoint. Keep the tag, download and checksum together. */
export async function getLatestRelease(): Promise<Release> {
  const response = await fetch(`https://api.github.com/repos/${REPOSITORY}/releases/latest`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'splivia-website' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`GitHub release lookup failed (HTTP ${response.status})`);

  const { tag_name: tag, published_at: published, assets }: GitHubRelease = await response.json();
  const version = /^v?(\d+\.\d+\.\d+(?:[-+][0-9a-z.+-]+)?)$/i.exec(tag)?.[1];
  if (!version || !published) throw new Error('Expected a published Splivia release tagged vX.Y.Z');

  const apk = assets?.find(asset => asset.name === 'splivia.apk' && asset.state === 'uploaded');
  const digest = /^sha256:([a-f0-9]{64})$/i.exec(apk?.digest ?? '')?.[1];
  if (!digest) throw new Error(`Release ${tag} needs an uploaded splivia.apk with a SHA-256 digest`);

  return {
    version,
    date: published.slice(0, 10),
    apkUrl: `${RELEASES_URL}/download/${tag}/splivia.apk`,
    sha256: digest.toLowerCase(),
  };
}
