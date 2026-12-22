import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { parse } from 'yaml';

type Post = {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  body: string;
};

const folder = join(process.cwd(), 'content/blog');

function readPost(file: string): Post {
  const source = readFileSync(join(folder, file), 'utf8').replaceAll('\r\n', '\n');
  const [, header, body] = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(source) ?? [];
  if (!header || !body?.trim()) throw new Error(`Missing frontmatter or content in ${file}`);
  const meta = parse(header);
  if (!['title', 'slug', 'description', 'date', 'category'].every(key =>
    typeof meta?.[key] === 'string' && meta[key].trim()) ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.slug) || file !== meta.slug + '.md' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || !Number.isFinite(Date.parse(meta.date))) {
    throw new Error(`Invalid blog metadata in ${file}`);
  }
  return { ...meta, body };
}

export const posts = readdirSync(folder).filter(file => file.endsWith('.md')).map(readPost)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const site = 'https://splivia.xyz';
export const blogPath = (slug?: string) => slug ? `/blog/${slug}/` : '/blog/';

export function blogMetadata(post?: Post): Metadata {
  const title = post ? post.title + ' | Splivia' : 'Splivia Blog | Guides to splitting expenses';
  const description = post?.description ?? 'Practical guides for sharing rent, splitting dinner bills and settling trip expenses with friends.';
  const url = site + blogPath(post?.slug);
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      title, description, url, siteName: 'Splivia',
      images: [{ url: site + '/icon.png', alt: 'Splivia' }],
      ...(post ? { type: 'article', publishedTime: post.date } : { type: 'website' }),
    },
  };
}
