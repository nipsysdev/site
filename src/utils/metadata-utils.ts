import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { OG_IMAGE_PATH, SITE_URL } from '@/constants/site';
import type { RouteData } from '@/types/routing';
import { hreflangAlternates, localePageUrl } from '@/utils/locale-urls';

const OPEN_GRAPH_LOCALES = {
  en: 'en_US',
  fr: 'fr_FR',
} as const;

type Locale = keyof typeof OPEN_GRAPH_LOCALES;

export async function setPageMeta(
  routeData: RouteData,
  page?: string,
): Promise<Metadata> {
  const { locale } = await routeData.params;
  const tMeta = await getTranslations({ locale, namespace: 'Metadata' });

  // The home page carries the full title; every other page is "<page> @ <name>".
  const title = page
    ? `${(await getTranslations({ locale, namespace: 'Pages' }))(page)} @ ${tMeta('name')}`
    : tMeta('title');
  const description = tMeta('description');
  const pagePath = page ? `/${page}` : '';
  const url = localePageUrl(locale, pagePath);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: url,
      languages: hreflangAlternates(pagePath),
    },
    openGraph: {
      type: 'website',
      url,
      siteName: new URL(SITE_URL).hostname,
      title,
      description,
      locale: OPEN_GRAPH_LOCALES[locale as Locale],
      images: [{ url: OG_IMAGE_PATH, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE_PATH],
    },
  };
}
