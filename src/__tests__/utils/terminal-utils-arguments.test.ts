import { describe, expect, it } from 'vitest';
import { parseArguments, tokenize } from '@/utils/terminal-utils';

describe('terminal-utils', () => {
  describe('tokenize', () => {
    it('splits simple space-separated tokens', () => {
      expect(tokenize('help detailed')).toEqual(['help', 'detailed']);
    });

    it('collapses multiple spaces', () => {
      expect(tokenize('help   detailed')).toEqual(['help', 'detailed']);
    });

    it('handles leading and trailing whitespace', () => {
      expect(tokenize('  help  ')).toEqual(['help']);
    });

    it('respects single quotes', () => {
      expect(tokenize("cat 'my file.txt'")).toEqual(['cat', 'my file.txt']);
    });

    it('respects double quotes', () => {
      expect(tokenize('cat "my file.txt"')).toEqual(['cat', 'my file.txt']);
    });

    it('returns empty array for empty string', () => {
      expect(tokenize('')).toEqual([]);
    });

    it('returns empty array for whitespace-only string', () => {
      expect(tokenize('   ')).toEqual([]);
    });

    it('preserves single quotes inside double quotes', () => {
      expect(tokenize('echo "it\'s here"')).toEqual(['echo', "it's here"]);
    });

    it('preserves double quotes inside single quotes', () => {
      expect(tokenize('echo \'say "hi"\'')).toEqual(['echo', 'say "hi"']);
    });
  });

  describe('parseArguments', () => {
    it('returns positional args only', () => {
      expect(parseArguments(['src', 'app', 'page.tsx'])).toEqual({
        positional: ['src', 'app', 'page.tsx'],
        flags: [],
        options: {},
      });
    });

    it('splits grouped short flags -la into [l, a]', () => {
      expect(parseArguments(['-la'])).toEqual({
        positional: [],
        flags: ['l', 'a'],
        options: {},
      });
    });

    it('handles separate short flags -l -a', () => {
      expect(parseArguments(['-l', '-a'])).toEqual({
        positional: [],
        flags: ['l', 'a'],
        options: {},
      });
    });

    it('handles long flag --all', () => {
      expect(parseArguments(['--all'])).toEqual({
        positional: [],
        flags: ['all'],
        options: {},
      });
    });

    it('handles key=value option --key=value', () => {
      expect(parseArguments(['--format=json'])).toEqual({
        positional: [],
        flags: [],
        options: { format: 'json' },
      });
    });

    it('treats -- as end-of-options marker', () => {
      expect(parseArguments(['--', '--weird', '-x'])).toEqual({
        positional: ['--weird', '-x'],
        flags: [],
        options: {},
      });
    });

    it('mixes grouped short flags and positional args', () => {
      expect(parseArguments(['-la', 'src'])).toEqual({
        positional: ['src'],
        flags: ['l', 'a'],
        options: {},
      });
    });

    it('combines flags, options, and positional args', () => {
      expect(parseArguments(['-l', '--format=json', 'src'])).toEqual({
        positional: ['src'],
        flags: ['l'],
        options: { format: 'json' },
      });
    });

    it('returns empty result for empty tokens', () => {
      expect(parseArguments([])).toEqual({
        positional: [],
        flags: [],
        options: {},
      });
    });

    it('treats a lone dash as a positional arg', () => {
      expect(parseArguments(['-'])).toEqual({
        positional: ['-'],
        flags: [],
        options: {},
      });
    });
  });
});
