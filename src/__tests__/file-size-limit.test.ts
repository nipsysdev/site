import { readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const MAX_LINES = 400;
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SCOPED_DIRS = ['src', 'scripts'];
const CODE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py'];
// Directories that hold generated, vendored, or installed code rather than
// source the owner maintains.
const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.venv-scripts',
  '__pycache__',
  'coverage',
  'dist',
  'out',
]);

function isCodeFile(name: string): boolean {
  return CODE_EXTENSIONS.includes(extname(name));
}

function collectCodeFiles(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const entryPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        collectCodeFiles(entryPath, found);
      }
    } else if (isCodeFile(entry.name)) {
      found.push(entryPath);
    }
  }
  return found;
}

describe('file size limit', () => {
  it('keeps every source file under 400 lines', () => {
    const oversized = SCOPED_DIRS.flatMap((scopedDir) =>
      collectCodeFiles(join(REPO_ROOT, scopedDir)),
    )
      .map((path) => ({
        path,
        lines: readFileSync(path, 'utf8').split('\n').length,
      }))
      .filter((file) => file.lines > MAX_LINES);

    const report = oversized
      .map((file) => `${file.path}: ${file.lines} lines`)
      .join('\n');
    expect(
      report,
      `Files exceeding the ${MAX_LINES}-line limit:\n${report}`,
    ).toBe('');
  });
});
