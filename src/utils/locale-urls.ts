import { HREFLANG_DEFAULT_LOCALE, SITE_URL } from '@/constants/site';
import { routing } from '@/i18n/routing';

export function localePageUrl(locale: string, pagePath = ''): string {
  return new URL(`/${locale}${pagePath}/`, SITE_URL).toString();
}

export function hreflangAlternates(pagePath = ''): Record<string, string> {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, localePageUrl(locale, pagePath)]),
  );

  return {
    ...languages,
    'x-default': localePageUrl(HREFLANG_DEFAULT_LOCALE, pagePath),
  };
}
