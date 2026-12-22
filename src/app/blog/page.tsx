import { blogMetadata, blogPath, posts } from '@/blog';
import { PostList } from './PostList';

export const metadata = blogMetadata();

export default function BlogIndex() {
  return (
    <>
      <h1>Splivia Blog<span className="text-lime-deep">.</span></h1>
      <PostList posts={posts.map(({ title, category, description, slug, body }) => ({
        title, category, description, href: blogPath(slug),
        searchText: [title, category, description, body].join(' ').toLowerCase(),
      }))} />
    </>
  );
}
