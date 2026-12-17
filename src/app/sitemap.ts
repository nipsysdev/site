import type { MetadataRoute } from 'next';
import { Routes } from '@/constants/routes';
import { routing } from '@/i18n/routing';
import { hreflangAlternates, localePageUrl } from '@/utils/locale-urls';

export const dynamic = 'force-static';

const ROUTE_PATHS: string[] = [
  Routes.welcome,
  Routes.whoami,
  Routes.resume,
  Routes.contact,
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) =>
    ROUTE_PATHS.map((routePath) => {
      const pagePath = routePath === Routes.welcome ? '' : routePath;

      return {
        url: localePageUrl(locale, pagePath),
        alternates: { languages: hreflangAlternates(pagePath) },
      };
    }),
  );
}
