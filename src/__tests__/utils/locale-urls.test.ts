import { describe, expect, it } from 'vitest';

import { hreflangAlternates, localePageUrl } from '@/utils/locale-urls';

describe('locale-urls', () => {
  describe('localePageUrl', () => {
    it('builds the home URL with the trailing slash the static export serves', () => {
      expect(localePageUrl('en')).toBe('https://xav.dev/en/');
    });

    it('builds a sub-page URL', () => {
      expect(localePageUrl('fr', '/contact')).toBe(
        'https://xav.dev/fr/contact/',
      );
    });
  });

  describe('hreflangAlternates', () => {
    it('lists every locale with French as the x-default', () => {
      expect(hreflangAlternates()).toEqual({
        en: 'https://xav.dev/en/',
        fr: 'https://xav.dev/fr/',
        'x-default': 'https://xav.dev/fr/',
      });
    });

    it('points every locale at the same sub-page', () => {
      expect(hreflangAlternates('/contact')).toEqual({
        en: 'https://xav.dev/en/contact/',
        fr: 'https://xav.dev/fr/contact/',
        'x-default': 'https://xav.dev/fr/contact/',
      });
    });
  });
});
