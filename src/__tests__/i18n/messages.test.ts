import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/intl';
import en from '@/i18n/messages/en.json';
import fr from '@/i18n/messages/fr.json';
import { messagesByLocale } from '@/i18n/messages-map';

/** Collects the path of every leaf (string/number) in a message tree,
 *  indexing arrays by position so shape differences surface as paths. */
function collectLeafPaths(node: unknown, prefix = ''): string[] {
  if (Array.isArray(node)) {
    return node.flatMap((child, index) =>
      collectLeafPaths(child, `${prefix}[${index}]`),
    );
  }
  if (node !== null && typeof node === 'object') {
    return Object.entries(node).flatMap(([key, child]) =>
      collectLeafPaths(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

describe('i18n message parity', () => {
  it('en.json and fr.json carry identical key sets', () => {
    const enPaths = new Set(collectLeafPaths(en));
    const frPaths = new Set(collectLeafPaths(fr));

    const onlyInEn = [...enPaths].filter((path) => !frPaths.has(path));
    const onlyInFr = [...frPaths].filter((path) => !enPaths.has(path));

    expect(onlyInEn).toEqual([]);
    expect(onlyInFr).toEqual([]);
  });
});

describe('messagesByLocale', () => {
  it('carries exactly the locales in routing.locales', () => {
    expect(Object.keys(messagesByLocale).sort()).toEqual(
      [...routing.locales].sort(),
    );
  });
});
