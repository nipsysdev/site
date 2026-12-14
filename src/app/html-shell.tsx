import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import LoadSequence from '@/components/LoadSequence';
import 'tailwindcss/index.css';
import '@nipsys/lsd/css';
import '@/app/globals.css';
import '@/utils/chunk-retry';

const ubuntuMono = localFont({
  src: [
    {
      path: '../../public/fonts/UbuntuMono-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/UbuntuMono-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-ubuntu-mono',
  display: 'swap',
  preload: true,
});

const ubuntu = localFont({
  src: [
    {
      path: '../../public/fonts/Ubuntu-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/Ubuntu-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../public/fonts/Ubuntu-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-ubuntu',
  display: 'swap',
  preload: true,
});

/**
 * Shared document shell for the app's two root layouts: the localized one at
 * [locale] (lang from the locale param) and the unlocalized one (root redirect
 * and 404, lang falls back to the default locale). Next.js has no way to read
 * the [locale] segment from a shared ancestor of it, so <html> must live
 * below the segment that owns the param.
 */
export default function HtmlShell({
  lang,
  children,
}: Readonly<{
  lang: string;
  children: ReactNode;
}>) {
  return (
    <html
      lang={lang}
      data-theme="paper-blue"
      suppressHydrationWarning
      className={`light ${ubuntuMono.variable} ${ubuntu.variable}`}
    >
      <head>
        <meta name="theme-color" content="#f6f2ea" />
        <meta name="application-name" content="xav.dev" />
        <meta name="apple-mobile-web-app-title" content="xav.dev" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0, interactive-widget=resizes-content"
        />
      </head>
      <body className="h-dvh w-screen monospace">
        <LoadSequence>{children}</LoadSequence>
      </body>
    </html>
  );
}
