import { describe, expect, it } from 'vitest';
import HelpOutput from '@/components/cmd-outputs/HelpOutput';
import { Command } from '@/types/terminal';
import {
  newTerminalEntry,
  parseTerminalEntry,
  unrecognizedTerminalEntry,
} from '@/utils/terminal-utils';

describe('terminal-utils', () => {
  describe('Entry Creation Functions', () => {
    describe('newTerminalEntry', () => {
      it('creates entry with all fields provided', () => {
        const beforeTime = Date.now();
        const entry = newTerminalEntry(
          Command.Help,
          HelpOutput,
          { positional: ['detailed'], flags: [], options: { format: 'json' } },
          'help detailed --format=json',
        );
        const afterTime = Date.now();

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.output).toBe(HelpOutput);
        expect(entry.args.positional).toEqual(['detailed']);
        expect(entry.args.options).toEqual({ format: 'json' });
        expect(entry.rawInput).toBe('help detailed --format=json');
        expect(entry.timestamp).toBeGreaterThanOrEqual(beforeTime);
        expect(entry.timestamp).toBeLessThanOrEqual(afterTime);
      });

      it('creates entry with minimal fields (command only)', () => {
        const entry = newTerminalEntry(Command.Welcome);

        expect(entry.cmdName).toBe(Command.Welcome);
        expect(entry.output).toBeUndefined();
        expect(entry.args.positional).toEqual([]);
        expect(entry.args.flags).toEqual([]);
        expect(entry.args.options).toEqual({});
        expect(entry.rawInput).toBe('');
      });

      it('creates entry with command and output only', () => {
        const entry = newTerminalEntry(Command.Help, HelpOutput);

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.output).toBe(HelpOutput);
        expect(entry.args.positional).toEqual([]);
        expect(entry.rawInput).toBe('');
      });

      it('creates entry with command and args only', () => {
        const entry = newTerminalEntry(Command.Help, undefined, {
          positional: ['verbose'],
          flags: [],
          options: {},
        });

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.output).toBeUndefined();
        expect(entry.args.positional).toEqual(['verbose']);
      });

      it('always includes a timestamp', () => {
        const entry = newTerminalEntry(Command.Help);
        expect(entry.timestamp).toBeTypeOf('number');
        expect(entry.timestamp).toBeGreaterThan(0);
      });
    });

    describe('unrecognizedTerminalEntry', () => {
      it('creates entry with unknown command name', () => {
        const entry = unrecognizedTerminalEntry('foobar');

        expect(entry.cmdName).toBe('foobar');
        expect(entry.output).toBeUndefined();
        expect(entry.args.positional).toEqual([]);
        expect(entry.args.flags).toEqual([]);
        expect(entry.args.options).toEqual({});
        expect(entry.rawInput).toBe('foobar');
      });

      it('creates entry with empty string command', () => {
        const entry = unrecognizedTerminalEntry('');

        expect(entry.cmdName).toBe('');
        expect(entry.output).toBeUndefined();
        expect(entry.rawInput).toBe('');
      });

      it('creates entry with special characters in command', () => {
        const entry = unrecognizedTerminalEntry('foo-bar-baz');

        expect(entry.cmdName).toBe('foo-bar-baz');
        expect(entry.rawInput).toBe('foo-bar-baz');
      });

      it('includes timestamp', () => {
        const entry = unrecognizedTerminalEntry('unknown');
        expect(entry.timestamp).toBeTypeOf('number');
      });

      it('has empty args and rawInput equal to name', () => {
        const entry = unrecognizedTerminalEntry('not-a-command');

        expect(entry.args).toEqual({
          positional: [],
          flags: [],
          options: {},
        });
        expect(entry.rawInput).toBe('not-a-command');
      });
    });
  });

  describe('Entry Parsing Functions', () => {
    describe('parseTerminalEntry', () => {
      it('parses help command', () => {
        const entry = parseTerminalEntry('help');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.positional).toEqual([]);
      });

      it('parses whoami command', () => {
        expect(parseTerminalEntry('whoami').cmdName).toBe(Command.Whoami);
      });

      it('parses contact command', () => {
        expect(parseTerminalEntry('contact').cmdName).toBe(Command.Contact);
      });

      it('parses build-info command', () => {
        expect(parseTerminalEntry('build-info').cmdName).toBe(
          Command.BuildInfo,
        );
      });

      it('parses welcome command', () => {
        expect(parseTerminalEntry('welcome').cmdName).toBe(Command.Welcome);
      });

      it('treats removed commands as unrecognized', () => {
        expect(parseTerminalEntry('status').cmdName).toBe('status');
        expect(parseTerminalEntry('status').output).toBeUndefined();
        expect(parseTerminalEntry('gallery').cmdName).toBe('gallery');
        expect(parseTerminalEntry('gallery').output).toBeUndefined();
      });

      it('parses resume command', () => {
        expect(parseTerminalEntry('resume').cmdName).toBe(Command.Resume);
      });

      it('parses command with positional arg', () => {
        const entry = parseTerminalEntry('help detailed');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.positional).toEqual(['detailed']);
      });

      it('parses command with --key=value option', () => {
        const entry = parseTerminalEntry('help --format=json');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.options).toEqual({ format: 'json' });
      });

      it('returns unrecognized entry for unknown command', () => {
        const entry = parseTerminalEntry('foobar');

        expect(entry.cmdName).toBe('foobar');
        expect(entry.output).toBeUndefined();
      });

      it('returns full trimmed input as cmdName for unknown multi-word command', () => {
        const entry = parseTerminalEntry('foo bar');

        expect(entry.cmdName).toBe('foo bar');
      });

      it('handles empty string', () => {
        const entry = parseTerminalEntry('');

        expect(entry.cmdName).toBe('');
        expect(entry.output).toBeUndefined();
      });

      it('handles whitespace-only string', () => {
        const entry = parseTerminalEntry('   ');

        expect(entry.cmdName).toBe('');
      });

      it('collapses multiple spaces between tokens', () => {
        const entry = parseTerminalEntry('help   detailed');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.positional).toEqual(['detailed']);
      });

      it('parses Unix-style grouped short flags -la src via a registered command', () => {
        const entry = parseTerminalEntry('help -la src');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.flags).toEqual(['l', 'a']);
        expect(entry.args.positional).toEqual(['src']);
      });

      it('parses quoted file path as single positional arg via a registered command', () => {
        const entry = parseTerminalEntry('help "my file.txt"');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.positional).toEqual(['my file.txt']);
      });

      it('respects -- end-of-options marker via a registered command', () => {
        const entry = parseTerminalEntry('help -- --weird');

        expect(entry.cmdName).toBe(Command.Help);
        expect(entry.args.flags).toEqual([]);
        expect(entry.args.positional).toEqual(['--weird']);
      });

      it('includes timestamp in parsed entry', () => {
        const entry = parseTerminalEntry('help');
        expect(entry.timestamp).toBeTypeOf('number');
      });

      it('sets rawInput equal to trimmed input', () => {
        const entry = parseTerminalEntry('  help detailed  ');

        expect(entry.rawInput).toBe('help detailed');
      });

      it('attaches the registered output component for valid commands', () => {
        const entry = parseTerminalEntry('help');
        expect(entry.output).toBe(HelpOutput);
      });
    });
  });
});
