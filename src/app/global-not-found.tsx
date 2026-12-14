import { Typography } from '@nipsys/lsd';
import type { Metadata } from 'next';
import { ubuntu, ubuntuMono } from '@/app/fonts';
import { THEME_NAME } from '@/constants/theme';
import { routing } from '@/i18n/intl';
import en from '@/i18n/messages/en.json';
import fr from '@/i18n/messages/fr.json';
import 'tailwindcss/index.css';
import '@nipsys/lsd/css';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: `${en.NotFound.heading} — ${en.Metadata.title}`,
};

/**
 * Global 404 for unmatched routes. With the app's two root layouts there is no
 * single layout to compose a 404 from, so this file (enabled by the
 * experimental globalNotFound flag) renders the full document itself: it
 * bypasses every layout and must import its own styles and fonts. The document
 * language is the default locale, so both locale variants are shown.
 */
export default function GlobalNotFound() {
  return (
    <html
      lang={routing.defaultLocale}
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
        <main className="flex h-full flex-col items-center justify-center gap-(--lsd-spacing-base) p-(--lsd-spacing-base) text-center">
          <Typography variant="h1">{en.NotFound.heading}</Typography>
          <Typography variant="body1" className="text-muted">
            {en.NotFound.message}
          </Typography>
          <Typography variant="h2" as="p" lang="fr">
            {fr.NotFound.heading}
          </Typography>
          <Typography variant="body1" className="text-muted" lang="fr">
            {fr.NotFound.message}
          </Typography>
          <nav className="flex items-center gap-(--lsd-spacing-small) pt-(--lsd-spacing-small)">
            <a href="/en/" className="text-link">
              {en.NotFound.backToHome}
            </a>
            <a href="/fr/" className="text-link" lang="fr">
              {fr.NotFound.backToHome}
            </a>
          </nav>
        </main>
      </body>
    </html>
  );
}
