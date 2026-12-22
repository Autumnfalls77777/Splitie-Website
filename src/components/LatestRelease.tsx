'use client';

import { useEffect, useState } from 'react';
import { APK_DATE, APK_VERSION } from '@/config';

const initial = { version: APK_VERSION, date: APK_DATE };
let pending: Promise<typeof initial> | undefined;

export function useLatestRelease() {
  const [release, setRelease] = useState(initial);
  useEffect(() => {
    let active = true;
    pending ??= fetch('/api/release')
      .then(async response => {
        if (!response.ok) return initial;
        const { version, date } = await response.json();
        return typeof version === 'string' && typeof date === 'string'
          ? { version, date } : initial;
      })
      .catch(() => initial)
      .finally(() => { pending = undefined; });
    pending.then(value => { if (active) setRelease(value); });
    return () => { active = false; };
  }, []);
  return release;
}

export function ReleaseSchema({ data }: { data: { '@graph': Record<string, unknown>[] } }) {
  const { version } = useLatestRelease();
  const graph = data['@graph'].map(item => item['@type'] === 'SoftwareApplication'
    ? { ...item, softwareVersion: version } : item);
  const json = JSON.stringify({ ...data, '@graph': graph }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
