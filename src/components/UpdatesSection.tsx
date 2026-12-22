'use client';

import { useLatestRelease } from './LatestRelease';
import { RELEASES_URL } from '@/config';
import { updates, type UpdateEntry } from '@/updates';
import { Icon } from './Icons';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

function UpdateRow({ entry }: { entry: UpdateEntry }) {
  return (
    <article className="update-row">
      <div className="update-meta">
        <p className="update-version">v{entry.version}</p>
        <time className="update-date" dateTime={entry.date}>
          {formatDate(entry.date)}
        </time>
        <span className="update-type">
          {entry.type === 'apk' ? 'New APK' : 'In-app update'}
        </span>
      </div>

      <div>
        <h3>{entry.title}</h3>
        <ul className="update-notes">
          {entry.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function UpdatesSection() {
  const { version, date } = useLatestRelease();
  const latest = updates.find(entry => entry.version === version);
  const older = updates.filter(entry =>
    entry.version.localeCompare(version, 'en', { numeric: true }) < 0
  );

  return (
    <section id="updates" className="updates-section">
      <div className="container-page updates-grid">
        <div className="updates-head">
          <h2 className="section-title">What&apos;s new.</h2>
          <p className="section-lede">
            Fixes arrive over the air. Changes to native code need a fresh APK, installed over the
            top.
          </p>
        </div>

        <div>
          {latest ? (
            <UpdateRow entry={{ ...latest, date }} />
          ) : (
            <article className="update-row">
              <div className="update-meta">
                <p className="update-version">v{version}</p>
                <time className="update-date" dateTime={date}>{formatDate(date)}</time>
              </div>
              <h3><a href={RELEASES_URL}>Read the release notes on GitHub</a></h3>
            </article>
          )}

          {older.length > 0 ? (
            <details className="older-updates">
              <summary>
                Older releases
                <Icon name="chevron-down" size={17} />
              </summary>
              {older.map((entry) => (
                <UpdateRow key={`${entry.version}-${entry.date}`} entry={entry} />
              ))}
            </details>
          ) : null}
        </div>
      </div>
    </section>
  );
}
