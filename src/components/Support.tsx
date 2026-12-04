import { GITHUB_URL, SUPPORT_EMAIL, SUPPORT_HOURS, SUPPORT_PHONE } from '@/config';
import { Icon } from './Icons';

const quickLinks = [
  {
    href: '#install',
    label: 'Install Splitie',
    body: 'Download the APK and get past the Android install warning.',
  },
  {
    href: '#updates',
    label: "What's new",
    body: 'Over-the-air fixes and the latest version notes.',
  },
  {
    href: '#privacy',
    label: 'Privacy summary',
    body: 'What we store, what we never touch, and how to delete it.',
  },
  {
    href: '#terms',
    label: 'Terms',
    body: 'The short version of the rules for using Splitie.',
  },
];

export function Support() {
  return (
    <section id="support" className="support-section section-pad">
      <div className="container-page support-grid">
        <div className="support-copy">
          <p className="support-eyebrow">
            <span className="support-eyebrow-dot" />
            Support
          </p>
          <h2 className="section-title">Need a hand?</h2>
          <p className="section-lede">
            Splitie is built by one person, so replies come from a real human. Bugs, confusing
            balances, or a feature you keep wishing for — send it over.
          </p>

          <div className="support-links">
            {quickLinks.map((link) => (
              <a key={link.href} href={link.href} className="support-link">
                <span>
                  <span className="support-link-label">{link.label}</span>
                  <span className="support-link-body">{link.body}</span>
                </span>
                <Icon name="arrow-right" size={14} />
              </a>
            ))}
          </div>
        </div>

        <div className="support-card">
          <span className="support-card-badge">
            <span />
            Usually replies within a day
          </span>

          <h3>Talk to a human.</h3>
          <p className="support-card-body">
            Email is the fastest way to reach us. Include the trip name and what you expected to
            happen — screenshots help too.
          </p>

          <a className="support-email" href={`mailto:${SUPPORT_EMAIL}`}>
            <Icon name="mail" size={17} />
            {SUPPORT_EMAIL}
          </a>

          <dl className="support-meta">
            <div>
              <dt>Phone</dt>
              <dd>{SUPPORT_PHONE}</dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{SUPPORT_HOURS}</dd>
            </div>
          </dl>

          <div className="support-actions">
            <a className="btn btn-ink" href={`mailto:${SUPPORT_EMAIL}`}>
              <Icon name="mail" size={16} />
              Email support
            </a>
            <a
              className="btn btn-on-lime"
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="github" size={16} />
              Report a bug
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
