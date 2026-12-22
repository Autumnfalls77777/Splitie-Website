import type { MetadataRoute } from 'next';
import { blogPath, posts, site } from '@/blog';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/privacy/', '/terms/', blogPath(), ...posts.map(post => blogPath(post.slug))]
    .map(path => ({ url: site + path }));
}
