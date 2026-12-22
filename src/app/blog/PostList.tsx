'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icons';

type Entry = {
  title: string;
  category: string;
  description: string;
  href: string;
  searchText: string;
};

export function PostList({ posts }: { posts: Entry[] }) {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = posts.filter(post => words.every(word => post.searchText.includes(word)));

  return (
    <>
      <div role="search" className="mt-9 flex flex-wrap items-center gap-4">
        <input type="search" aria-label="Search blog posts" placeholder="Search guides, e.g. rent or fuel"
          className="w-full max-w-md rounded-xl border border-line bg-surface px-4 py-3 focus:outline-2 focus:outline-lime-deep"
          value={query} onChange={event => setQuery(event.target.value)} />
        <span role="status" className="text-sm text-ink-muted">
          {results.length ? results.length + (results.length === 1 ? ' guide' : ' guides') : 'No matches. Try a different keyword.'}
        </span>
      </div>
      <ul className="mt-6 border-t border-line">
        {results.map(post => (
          <li key={post.href} className="border-b border-line">
            <a className="blog-entry group" href={post.href}>
              <span className="blog-category">{post.category}</span>
              <div>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-lime-soft text-lime-ink group-hover:bg-lime group-hover:text-on-lime">
                <Icon name="arrow-right" size={20} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
