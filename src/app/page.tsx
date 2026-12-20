import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { Install } from '@/components/Install';
import { Ledger } from '@/components/Ledger';
import { Nav } from '@/components/Nav';
import { Support } from '@/components/Support';
import { UpdatesSection } from '@/components/UpdatesSection';
import { APK_VERSION } from '@/config';

const title = 'Splitie — Split Expenses with Friends & Groups';
const description =
  'Split bills with friends, roommates and travel groups. Track shared expenses, see who owes whom and record settlements. Download Splitie for Android.';

const home = 'https://splitie.xyz/';
const preview = { url: home + 'share.png', width: 1200, height: 630, alt: 'Splitie — Split shared expenses on Android' };

export const metadata: Metadata = {
  metadataBase: new URL(home),
  alternates: { canonical: home },
  title,
  description,
  applicationName: 'Splitie',
  keywords: [
    'split expenses',
    'trip expense splitter',
    'expense sharing app',
    'settle up',
    'Android APK',
    'Splitie',
  ],
  authors: [{ name: 'Prabal Jaiswal' }],
  creator: 'Prabal Jaiswal',
  icons: {
    icon: [{ url: '/favicon.png', type: 'image/png' }],
    apple: [{ url: '/icon.png', type: 'image/png' }],
  },
  openGraph: {
    title,
    description,
    type: 'website',
    url: home,
    images: [preview],
    siteName: 'Splitie',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    images: [preview],
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://splitie.xyz/#website',
      name: 'Splitie',
      url: 'https://splitie.xyz/',
      about: { '@id': 'https://splitie.xyz/#app' },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://splitie.xyz/#app',
      name: 'Splitie',
      url: 'https://splitie.xyz/',
      image: 'https://splitie.xyz/share.png',
      downloadUrl: 'https://splitie.xyz/download',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Android 7.0+',
      softwareVersion: APK_VERSION,
      description: 'Track shared expenses, split bills and record settlements with friends and roommates.',
      featureList: ['Equal and unequal splits', 'Trip balances', 'Settlement reminders'],
      author: { '@type': 'Person', name: 'Prabal Jaiswal' },
    },
  ],
};

const questions = [
  ['Can I use Splitie for everyday bills?', 'Yes. A trip is a shared tab. Create one for a holiday, a house share or a dinner and invite the people splitting the bills.'],
  ['How do we split a bill if everyone owes a different amount?', 'Add the expense, select who paid and choose who shares it. Split equally or enter exact amounts, percentages or shares. For example, split a taxi equally and dinner by what each person ordered.'],
  ['Does Splitie transfer money?', 'Splitie calculates who owes whom. Pay each other separately, then record the settlement to update the group balances.'],
  ['How do I install Splitie?', 'On Android 7.0 or newer, use Download to get the latest APK. Follow the installation and file verification steps on this page. You can install it without the Play Store.'],
];

export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-contrast focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-contrast-ink"
      >
        Skip to content
      </a>

      <Nav />

      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <Ledger />
        <Install />
        <UpdatesSection />
        <section id="faq" className="section-pad container-page scroll-mt-24">
          <h2 className="section-title mb-8">Frequently asked questions</h2>
          {questions.map(([question, answer]) => (
            <details key={question} className="border-b border-line py-5">
              <summary className="cursor-pointer font-bold">{question}</summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-muted">{answer}</p>
            </details>
          ))}
        </section>
        <Support />
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </>
  );
}
