import type { routing } from '@/i18n/intl';
import en from '@/i18n/messages/en.json';
import fr from '@/i18n/messages/fr.json';

/**
 * Locale-keyed messages for server components that render outside the
 * next-intl request context (the global 404 document, the no-JS root
 * fallback) and therefore cannot use getTranslations. The key type derives
 * from routing.locales; a test asserts the keys stay in sync with it.
 */
export const messagesByLocale: Record<
  (typeof routing.locales)[number],
  typeof en
> = {
  en,
  fr,
};
