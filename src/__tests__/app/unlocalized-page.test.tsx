import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import RootPage from '@/app/(unlocalized)/page';

vi.mock('next-intl', async () => await import('@/__tests__/helpers/next-intl'));

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

describe('RootPage no-script redirect', () => {
  it('renders the meta refresh inside noscript and nowhere else', () => {
    const markup = renderToStaticMarkup(<RootPage />);
    const noscriptMatch = markup.match(/<noscript[^>]*>([\s\S]*?)<\/noscript>/);
    expect(noscriptMatch).not.toBeNull();

    const inside = noscriptMatch ? noscriptMatch[1] : '';
    expect(inside).toContain('http-equiv="refresh"');
    expect(inside).toContain('/en/');

    const outside = markup.replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/g, '');
    expect(outside).not.toContain('http-equiv="refresh"');
  });
});
