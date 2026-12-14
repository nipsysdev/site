import messages from '@/i18n/messages/en.json';

const resolve = (path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === 'object'
          ? (node as Record<string, unknown>)[part]
          : undefined,
      messages,
    );

/**
 * Shared next-intl mock: an identity translator over the English messages.
 * Wire it with `vi.mock('next-intl', async () => await import(here))`.
 */
export const useTranslations = (namespace?: string) => {
  const lookup = (key: string) =>
    resolve(namespace ? `${namespace}.${key}` : key);
  const t = (key: string) => {
    const value = lookup(key);
    return typeof value === 'string' ? value : key;
  };
  t.raw = (key: string) => lookup(key);
  return t;
};
