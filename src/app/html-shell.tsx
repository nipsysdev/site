import type { ReactNode } from 'react';
import { ubuntu, ubuntuMono } from '@/app/fonts';
import LoadSequence from '@/components/LoadSequence';
import { THEME_NAME } from '@/constants/theme';
import 'tailwindcss/index.css';
import '@nipsys/lsd/css';
import '@/app/globals.css';
import '@/utils/chunk-retry';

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
      data-theme={THEME_NAME}
      className={`light ${ubuntuMono.variable} ${ubuntu.variable}`}
    >
      <head>
        <meta name="theme-color" content="#f6f2ea" />
        <meta name="application-name" content="xav.dev" />
        <meta name="apple-mobile-web-app-title" content="xav.dev" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
        />
      </head>
      <body className="h-dvh w-screen monospace">
        <LoadSequence>{children}</LoadSequence>
      </body>
    </html>
  );
}
