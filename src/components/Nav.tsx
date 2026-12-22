'use client';

import { useEffect, useState } from 'react';

import { APK_URL } from '@/config';
import { Icon } from './Icons';
import { Logo } from './Logo';

const links = [
  { href: '#install', label: 'Install' },
  { href: '#updates', label: "What's new" },
  { href: '#faq', label: 'FAQ' },
  { href: '#support', label: 'Support' },
];

export function Nav({ blog = false }: { blog?: boolean }) {
  const home = blog ? '/' : '';
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="container-page grid h-[72px] max-[371px]:px-3 grid-cols-[1fr_auto_1fr] items-center gap-2">
        <a
          href={blog ? "/" : "#top"}
          className="justify-self-start text-ink transition-opacity hover:opacity-75"
          aria-label="Splivia home"
        >
          <Logo markClassName="h-7 w-7 md:h-8 md:w-8" wordmarkClassName="text-2xl max-[371px]:text-xl md:text-[1.65rem]" />
        </a>

        <nav aria-label="Primary" className="flex items-center text-[0.84rem] font-semibold">
          {['left', 'right'].map((side, index) => (
            <div key={side} className="contents">
              {index === 1 && (
                <a href="/blog/" aria-current={blog ? 'location' : undefined} onClick={() => setOpen(false)}
                  className="nav-blog">Blog</a>
              )}
              <div className={`hidden w-52 items-center gap-6 text-ink-muted lg:flex ${index ? 'pl-7' : 'justify-end pr-7'}`}>
                {(index ? links.slice(2) : links.slice(0, 2)).map(link => (
                  <a key={link.href} href={home + link.href} className="whitespace-nowrap hover:text-ink">{link.label}</a>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          <a
            href={APK_URL}
            className="btn btn-primary btn-sm nav-download"
            title="Download"
            aria-label="Download"
          >
            <Icon name="download" size={16} />
            <span className="hidden sm:inline">Download</span>
          </a>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[0.65rem] border border-line bg-surface text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'menu'} size={19} />
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-bg lg:hidden">
          <nav aria-label="Mobile" className="container-page flex flex-col py-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={home + link.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-line/70 py-3.5 text-[0.95rem] font-semibold text-ink last:border-0"
              >
                {link.label}
                <Icon name="arrow-right" size={16} className="text-ink-muted" />
              </a>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
