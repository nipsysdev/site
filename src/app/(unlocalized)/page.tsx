import LocaleRedirect from '@/components/LocaleRedirect';
import { routing } from '@/i18n/intl';
import en from '@/i18n/messages/en.json';

export default function RootPage() {
  return (
    <>
      {/* Script-less fallback: React hoists the meta refresh into the head,
          and the noscript link stays in the body for visitors without JS.
          http-equiv tags are not supported by the metadata API. */}
      <meta httpEquiv="refresh" content={`0; url=/${routing.defaultLocale}`} />
      <noscript>
        <p className="flex h-full items-center justify-center p-(--lsd-spacing-base)">
          <a href={`/${routing.defaultLocale}/`} className="text-link">
            {en.NotFound.backToHome}
          </a>
        </p>
      </noscript>
      <LocaleRedirect />
    </>
  );
}
