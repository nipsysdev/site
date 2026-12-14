import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEME_NAME } from '@/constants/theme';

describe('THEME_NAME', () => {
  it('names a theme stylesheet whose [data-theme] selector matches the constant', () => {
    const css = readFileSync(
      resolve(process.cwd(), `src/styles/themes/${THEME_NAME}.css`),
      'utf8',
    );
    expect(css).toContain(`[data-theme="${THEME_NAME}"]`);
  });
});
