import { marked } from 'marked';
import { notFound } from 'next/navigation';
import { blogMetadata, blogPath, posts, site } from '@/blog';

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function getPost({ params }: Props) {
  const { slug } = await params;
  return posts.find(post => post.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return blogMetadata(await getPost(props));
}

export default async function Article(props: Props) {
  const post = await getPost(props);
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: post.title, description: post.description, datePublished: post.date,
    url: site + blogPath(post.slug), image: site + '/icon.png',
    publisher: { '@type': 'Organization', name: 'Splivia', url: site },
  };
  return (
    <article className="blog-article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <a href="/blog/" className="font-bold">← All posts</a>
      <div className="mt-10 flex items-center gap-4">
        <span className="blog-category">{post.category}</span>
        <time dateTime={post.date} className="text-sm text-ink-muted">
          {new Date(post.date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}
        </time>
      </div>
      <h1>{post.title}</h1>
      {/* Only repository-authored Markdown is compiled at build time. */}
      <div className="blog-copy" dangerouslySetInnerHTML={{ __html: marked.parse(post.body, { async: false }) }} />
      <a href="/blog/" className="mt-12 inline-block font-bold">← All posts</a>
    </article>
  );
}
