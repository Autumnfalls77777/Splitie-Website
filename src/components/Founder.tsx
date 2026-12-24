import { existsSync } from 'node:fs';
import { Icon } from './Icons';

const socials = [
  { label: 'GitHub', href: 'https://github.com/Autumnfalls77777' },
  { label: 'Instagram', href: 'https://www.instagram.com/itzpal101/' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/prabal-jaiswal' },
  { label: 'Website', href: 'https://prabal.pages.dev' },
  { label: 'Email', href: 'mailto:prabaljaiswal69420@gmail.com' },
];

export function Founder() {
  const hasPortrait = existsSync('public/founder.jpg');

  return (
    <section id="founder" aria-labelledby="founder-title" className="section-pad scroll-mt-16 border-t border-line bg-surface">
      <div className="container-page grid items-center gap-12 md:grid-cols-[2fr_3fr] md:gap-16">
        <div className="flex flex-col items-center text-center">
          <div className="relative grid size-40 place-items-center overflow-hidden rounded-full bg-lime font-display text-6xl font-extrabold tracking-tighter text-on-lime ring-1 ring-lime ring-offset-4 ring-offset-surface lg:size-52">
            {hasPortrait ? (
              <img src="/founder.jpg" alt="Prabal Jaiswal" width="400" height="400"
                loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_21%] origin-[76%_25%] scale-125" />
            ) : <span aria-hidden="true">PJ</span>}
          </div>
          <p className="mt-7 font-display text-3xl font-extrabold tracking-tight">Prabal Jaiswal</p>
          <p className="mt-1 text-sm text-ink-muted">Founder of Splivia</p>
          <div className="mt-4 flex max-w-xs flex-wrap justify-center gap-x-5 gap-y-1">
            {socials.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 py-2 text-sm font-bold underline decoration-lime-deep underline-offset-4 hover:opacity-75">
                {label}<Icon name="arrow-right" size={14} className="-rotate-45" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h2 id="founder-title" className="section-title">Why I built Splivia<span className="text-lime-deep">.</span></h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted lg:text-xl lg:leading-relaxed">
            Whenever my roommates and I went out with friends, one of us would pick up the bill.
            We’d all say “I’ll send it when I get home,” and someone would forget. After a few
            nights out, the same friend was still waiting to get paid. I saw how awkward it got
            to keep asking, even between close friends. I built Splivia so we could settle up
            without anyone having to be the one who always brings up money.
          </p>
        </div>
      </div>
    </section>
  );
}
