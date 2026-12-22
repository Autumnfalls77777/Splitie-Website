import assert from 'node:assert/strict';
import test from 'node:test';
import { getLatestRelease } from './release.ts';

const apk = { name: 'splivia.apk', state: 'uploaded', digest: 'sha256:' + 'AB'.repeat(32) };
const release = { tag_name: 'v2.3.4', published_at: '2026-12-15T17:36:15Z', assets: [apk] };

test('keeps the version, digest and tag-specific APK together on successive builds', async t => {
  const other = { ...apk, name: 'other.apk', digest: 'sha256:' + 'ef'.repeat(32) };
  let current = { ...release, assets: [other, apk] };
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, 'https://api.github.com/repos/Autumnfalls77777/Splivia-Website/releases/latest');
    return Response.json(current);
  });
  const base = 'https://github.com/Autumnfalls77777/Splivia-Website/releases/download';
  assert.deepEqual(await getLatestRelease(), {
    version: '2.3.4', date: '2026-12-15', sha256: 'ab'.repeat(32), apkUrl: base + '/v2.3.4/splivia.apk',
  });
  current = { ...release, tag_name: '2.3.5', assets: [{ ...apk, digest: other.digest }] };
  assert.deepEqual(await getLatestRelease(), {
    version: '2.3.5', date: '2026-12-15', sha256: 'ef'.repeat(32), apkUrl: base + '/2.3.5/splivia.apk',
  });
});

test('stops the build on an API error, an invalid tag or an unverifiable APK', async t => {
  const api = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 403 }));
  await assert.rejects(getLatestRelease(), /HTTP 403/);
  api.mock.mockImplementation(async () => Response.json({ ...release, tag_name: 'latest' }));
  await assert.rejects(getLatestRelease(), /tagged/);
  for (const assets of [[], [{ ...apk, state: 'starter' }], [{ ...apk, digest: null }],
    [{ ...apk, digest: 'sha256:bad' }], [{ ...apk, digest: 'sha512:' + 'ab'.repeat(32) }]]) {
    api.mock.mockImplementation(async () => Response.json({ ...release, assets }));
    await assert.rejects(getLatestRelease(), /splivia\.apk with a SHA-256 digest/);
  }
});
