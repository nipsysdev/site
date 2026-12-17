import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next-intl/server', () => ({
  getTranslations: vi.fn(),
}));

import { getTranslations } from 'next-intl/server';
import type { Translator } from '@/i18n/intl';
import type { RouteData } from '@/types/routing';

const { setPageMeta } = await import('@/utils/metadata-utils');

const createMockRouteData = (locale: string): RouteData => ({
  params: Promise.resolve({ locale }),
});

describe('metadata-utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('setPageMeta', () => {
    const mockGetTranslations = vi.mocked(getTranslations);

    const metadataOnlyTranslations = (translations: Record<string, string>) =>
      ((key: string) => translations[key] ?? key) as Translator;

    it('returns base metadata with SEO tags when no page is provided', async () => {
      mockGetTranslations.mockResolvedValue(
        metadataOnlyTranslations({
          title: 'My Site',
          description: 'My personal website',
        }),
      );

      const result = await setPageMeta(createMockRouteData('en'));

      expect(result.title).toBe('My Site');
      expect(result.description).toBe('My personal website');
      expect(result.metadataBase?.toString()).toBe('https://xav.dev/');
      expect(result.alternates?.canonical).toBe('https://xav.dev/en/');
      expect(result.alternates?.languages).toEqual({
        en: 'https://xav.dev/en/',
        fr: 'https://xav.dev/fr/',
        'x-default': 'https://xav.dev/fr/',
      });
    });

    it('exposes Open Graph and Twitter Card tags from the translated copy', async () => {
      mockGetTranslations.mockResolvedValue(
        metadataOnlyTranslations({
          title: 'My Site',
          description: 'My personal website',
        }),
      );

      const result = await setPageMeta(createMockRouteData('fr'));

      expect(result.openGraph).toEqual({
        type: 'website',
        url: 'https://xav.dev/fr/',
        siteName: 'xav.dev',
        title: 'My Site',
        description: 'My personal website',
        locale: 'fr_FR',
        images: [
          {
            url: '/og-image.png',
            width: 1200,
            height: 630,
            alt: 'My Site',
          },
        ],
      });
      expect(result.twitter).toEqual({
        card: 'summary_large_image',
        title: 'My Site',
        description: 'My personal website',
        images: ['/og-image.png'],
      });
    });

    it('maps the en locale to the en_US Open Graph locale', async () => {
      mockGetTranslations.mockResolvedValue(
        metadataOnlyTranslations({
          title: 'My Site',
          description: 'My personal website',
        }),
      );

      const result = await setPageMeta(createMockRouteData('en'));

      expect(result.openGraph?.locale).toBe('en_US');
    });

    it('combines the page title with SEO tags when a page is provided', async () => {
      mockGetTranslations.mockImplementation(async (opts) => {
        const namespace = typeof opts === 'string' ? opts : opts?.namespace;
        if (namespace === 'Metadata') {
          return metadataOnlyTranslations({
            title: 'Xavier Saliniere — Senior Front-End Developer, Applied AI',
            name: 'Xavier Saliniere',
            description: 'My personal website',
          });
        }
        if (namespace === 'Pages') {
          return metadataOnlyTranslations({
            contact: 'Contact',
          });
        }
        return metadataOnlyTranslations({});
      });

      const result = await setPageMeta(createMockRouteData('en'), 'contact');

      expect(result.title).toBe('Contact @ Xavier Saliniere');
      expect(result.description).toBe('My personal website');
      expect(result.alternates?.canonical).toBe('https://xav.dev/en/contact/');
      expect(result.alternates?.languages).toEqual({
        en: 'https://xav.dev/en/contact/',
        fr: 'https://xav.dev/fr/contact/',
        'x-default': 'https://xav.dev/fr/contact/',
      });
      expect(result.openGraph?.url).toBe('https://xav.dev/en/contact/');
      expect(result.openGraph?.title).toBe('Contact @ Xavier Saliniere');
    });

    it('uses correct locale from routeData', async () => {
      let capturedLocale: string | undefined;

      mockGetTranslations.mockImplementation(async (opts) => {
        capturedLocale = typeof opts === 'string' ? undefined : opts?.locale;
        return metadataOnlyTranslations({
          title: 'Mon Site',
          description: 'Mon site personnel',
        });
      });

      await setPageMeta(createMockRouteData('fr'));

      expect(capturedLocale).toBe('fr');
    });

    it('calls getTranslations with correct namespaces', async () => {
      mockGetTranslations.mockImplementation(async (opts) => {
        const namespace = typeof opts === 'string' ? opts : opts?.namespace;
        if (namespace === 'Metadata') {
          return metadataOnlyTranslations({
            title: 'Test Title',
            name: 'Test Name',
            description: 'Test Description',
          });
        }
        if (namespace === 'Pages') {
          return metadataOnlyTranslations({
            contact: 'Page: contact',
          });
        }
        return metadataOnlyTranslations({});
      });

      await setPageMeta(createMockRouteData('en'), 'contact');

      // Should call getTranslations twice: once for Metadata, once for Pages
      expect(mockGetTranslations).toHaveBeenCalledTimes(2);
    });

    it('calls getTranslations once when no page is provided', async () => {
      mockGetTranslations.mockResolvedValue(
        metadataOnlyTranslations({
          title: 'Test Title',
          description: 'Test Description',
        }),
      );

      await setPageMeta(createMockRouteData('en'));

      // Should call getTranslations once for Metadata only
      expect(mockGetTranslations).toHaveBeenCalledTimes(1);
    });

    it('handles different page names', async () => {
      mockGetTranslations.mockImplementation(async (opts) => {
        const namespace = typeof opts === 'string' ? opts : opts?.namespace;
        if (namespace === 'Metadata') {
          return metadataOnlyTranslations({
            title: 'Site',
            name: 'Name',
            description: 'Description',
          });
        }
        if (namespace === 'Pages') {
          return metadataOnlyTranslations({
            whoami: 'Whoami',
            contact: 'Contact',
          });
        }
        return metadataOnlyTranslations({});
      });

      const routeData = createMockRouteData('en');

      const resultWhoami = await setPageMeta(routeData, 'whoami');
      expect(resultWhoami.title).toBe('Whoami @ Name');

      const resultContact = await setPageMeta(routeData, 'contact');
      expect(resultContact.title).toBe('Contact @ Name');
    });
  });
});
