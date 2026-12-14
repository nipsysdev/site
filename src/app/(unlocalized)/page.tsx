import LocaleRedirect from '@/components/LocaleRedirect';
import { routing } from '@/i18n/intl';
import { messagesByLocale } from '@/i18n/messages-map';

export default function RootPage() {
  return (
    <>
      {/* Script-less fallback: React renders metadata inside noscript inline
          instead of hoisting it into the head, so this refresh only fires
          without JavaScript and never beats the client redirect. The noscript
          content model in body is transparent (HTML standard 4.12.2), and the
          link list covers every locale. */}
      <noscript>
        <meta
          httpEquiv="refresh"
          content={`0; url=/${routing.defaultLocale}/`}
        />
        <p className="flex h-full items-center justify-center gap-(--lsd-spacing-small) p-(--lsd-spacing-base)">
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
        </p>
      </noscript>
      <LocaleRedirect />
    </>
  );
}
