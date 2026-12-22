'use client';

import { useLatestRelease } from './LatestRelease';
import { CONTACT_EMAIL, RELEASES_URL } from '@/config';
import { Icon } from './Icons';
import { Logo } from './Logo';

const sections = [
  { href: '#features', label: 'The app' },
  { href: '#install', label: 'Install' },
  { href: '#updates', label: "What's new" },
  { href: '#faq', label: 'FAQ' },
  { href: '#support', label: 'Support' },
];

export function Footer() {
  const { version } = useLatestRelease();
  return (
    <footer className="site-footer">
      <div className="container-page py-12 sm:py-16">
        <p className="footer-wordmark" aria-hidden="true" />

        <div className="footer-grid">
          <div>
            <a href="#top" className="text-ink" aria-label="Splivia, back to top">
              <Logo markClassName="h-8 w-8" wordmarkClassName="text-[1.75rem]" />
            </a>
            <p className="footer-note">
              A small, independent expense splitter for trips, dinners and shared homes.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="footer-mail">
              <Icon name="mail" size={14} />
              {CONTACT_EMAIL}
            </a>
            <p className="mt-3">
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 text-[0.86rem] font-semibold text-ink underline decoration-line-strong underline-offset-4"
              >
                <Icon name="github" size={14} />
                Releases
              </a>
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="footer-heading">Explore</h2>
            <div className="footer-links">
              {sections.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div className="footer-legal">
            <section id="privacy" className="scroll-mt-24">
              <h3>Privacy</h3>
              <p>
                Supabase stores your account, discovery response and expense records. Cloudflare
                helps prevent abuse. PostHog measures optional usage and Sentry reports crashes.
                Anyone with a shared summary link can see trip details.
              </p>
              <a className="underline" href="/privacy/">Read the Privacy Policy</a>
              <p className="legal-meta">Last updated 20 December 2026.</p>
            </section>

            <section id="terms" className="scroll-mt-24">
              <h3>Terms</h3>
              <p>
                You must be 18 or older. Splivia records expenses and settlements. Payments
                happen outside the app. Share codes and links carefully. Deleting your account
                removes trips you host for everyone.
              </p>
              <a className="underline" href="/terms/">Read the Terms of Service</a>
              <p className="legal-meta">Last updated 20 December 2026.</p>
            </section>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Splivia. Made by Autumn (Prabal Jaiswal).</p>
          <p>
            Android 7.0+ · v{version} · Not on the Play Store.
          </p>
        </div>
      </div>
    </footer>
  );
}
