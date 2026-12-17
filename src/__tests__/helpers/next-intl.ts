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
 * A missing key path throws, naming the key — a mistyped key must fail loudly.
 * Wire it with `vi.mock('next-intl', async () => await import(here))`.
 */
export const useTranslations = (namespace?: string) => {
  const lookup = (key: string) =>
    resolve(namespace ? `${namespace}.${key}` : key);
  const t = (key: string) => {
    const value = lookup(key);
    if (typeof value !== 'string') {
      throw new Error(
        `Missing message key: ${namespace ? `${namespace}.${key}` : key}`,
      );
    }
    return value;
  };
  t.raw = (key: string) => {
    const value = lookup(key);
    if (value === undefined) {
      throw new Error(
        `Missing message key: ${namespace ? `${namespace}.${key}` : key}`,
      );
    }
    return value;
  };
  return t;
};
