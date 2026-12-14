import { Typography } from '@nipsys/lsd';
import type { Metadata } from 'next';
import { Fragment } from 'react';
import { ubuntu, ubuntuMono } from '@/app/fonts';
import HeadTags from '@/app/head-tags';
import { THEME_NAME } from '@/constants/theme';
import { routing } from '@/i18n/intl';
import { messagesByLocale } from '@/i18n/messages-map';
import 'tailwindcss/index.css';
import '@nipsys/lsd/css';
import '@/app/globals.css';

export { viewport } from '@/app/head-tags';

const defaultMessages = messagesByLocale[routing.defaultLocale];

export const metadata: Metadata = {
  title: `${defaultMessages.NotFound.heading} — ${defaultMessages.Metadata.title}`,
};

/**
 * Global 404 for unmatched routes. With the app's two root layouts there is no
 * single layout to compose a 404 from, so this file (enabled by the
 * experimental globalNotFound flag) renders the full document itself: it
 * bypasses every layout and must import its own styles and fonts. The document
 * language is the default locale, and every locale variant is shown once: the
 * default in the heading, the rest in the loop below. The locale list is
 * routing.locales, mirrored by messagesByLocale (enforced by a test).
 */
export default function GlobalNotFound() {
  return (
    <html
      lang={routing.defaultLocale}
      data-theme={THEME_NAME}
      className={`light ${ubuntuMono.variable} ${ubuntu.variable}`}
    >
      <head>
        <HeadTags />
      </head>
      <body className="h-dvh w-screen">
        <main className="flex h-full flex-col items-center justify-center gap-(--lsd-spacing-base) p-(--lsd-spacing-base) text-center">
          <Typography variant="h1">
            {messagesByLocale[routing.defaultLocale].NotFound.heading}
          </Typography>
          <Typography variant="body1" className="text-muted">
            {messagesByLocale[routing.defaultLocale].NotFound.message}
          </Typography>
          {routing.locales
            .filter((locale) => locale !== routing.defaultLocale)
            .map((locale) => (
              <Fragment key={locale}>
                <Typography variant="h2" as="p" lang={locale}>
                  {messagesByLocale[locale].NotFound.heading}
                </Typography>
                <Typography
                  variant="body1"
                  className="text-muted"
                  lang={locale}
                >
                  {messagesByLocale[locale].NotFound.message}
                </Typography>
              </Fragment>
            ))}
          <nav className="flex items-center gap-(--lsd-spacing-small) pt-(--lsd-spacing-small)">
            {routing.locales.map((locale) => (
              <a
                key={locale}
                href={`/${locale}/`}
                className="text-link"
                lang={locale}
              >
                {messagesByLocale[locale].NotFound.backToHome}
              </a>
            ))}
          </nav>
        </main>
      </body>
    </html>
  );
}
