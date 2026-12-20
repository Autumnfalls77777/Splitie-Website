import type { Viewport } from 'next';

import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F4F5EC' },
    { media: '(prefers-color-scheme: dark)', color: '#0F1209' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/BricolageGrotesque-800.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/marketing.css" />
      </head>
      <body>{children}<script type="module" src="/marketing.mjs" /></body>
    </html>
  );
}
