import { createRequire } from 'node:module';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const require = createRequire(import.meta.url);

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      classNameStrategy: 'non-scoped',
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['node_modules', 'dist', '.next', 'coverage'],
    server: {
      deps: {
        // next-intl is inlined so that Vite (not Node ESM) resolves its ESM
        // dev build's extension-less `next/navigation`/`next/link` imports,
        // which the aliases below redirect to real files. `next` publishes no
        // `exports` map, so Node ESM cannot resolve those specifiers on its own.
        inline: ['@nipsys/lsd', 'next-intl'],
      },
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*'],
      exclude: [
        'src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
        'src/__tests__/**',
        'src/**/__tests__/**',
        'src/app/**', // Next.js app directory (mostly routing)
        'src/shims.d.ts',
        'src/types/**', // Type definitions don't need coverage
      ],
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage',
    },
  },
  resolve: {
    alias: [
      { find: '@', replacement: new URL('./src', import.meta.url).pathname },
      // Exact-match only: `next/navigation.js`, `next/link.js`, and Next's own
      // relative imports must keep resolving through the package root.
      {
        find: /^next\/navigation$/,
        replacement: require.resolve('next/navigation.js'),
      },
      {
        find: /^next\/link$/,
        replacement: require.resolve('next/link.js'),
      },
    ],
  },
});
