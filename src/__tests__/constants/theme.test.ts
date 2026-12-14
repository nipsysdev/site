import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BACKGROUND_COLOR, THEME_NAME } from '@/constants/theme';

describe('THEME_NAME', () => {
  it('names a theme stylesheet whose [data-theme] selector matches the constant', () => {
    const css = readFileSync(
      resolve(process.cwd(), `src/styles/themes/${THEME_NAME}.css`),
      'utf8',
    );
    expect(css).toContain(`[data-theme="${THEME_NAME}"]`);
  });
});

describe('BACKGROUND_COLOR', () => {
  it('equals the theme stylesheet --lsd-background value', () => {
    const css = readFileSync(
      resolve(process.cwd(), `src/styles/themes/${THEME_NAME}.css`),
      'utf8',
    );
    const match = css.match(/--lsd-background:\s*([^;]+);/);
    expect(match).not.toBeNull();
    expect(
      (match as RegExpMatchArray)[1].replace(/\s+/g, '').toLowerCase(),
    ).toBe(BACKGROUND_COLOR.toLowerCase());
  });
});
