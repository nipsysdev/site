import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Command, type CommandEntry } from '@/types/terminal';
import {
  getDisplayHost,
  getPastInputStr,
  getTerminalEntryInput,
  isRecognizedCommand,
} from '@/utils/terminal-utils';

describe('terminal-utils', () => {
  describe('Input String Functions', () => {
    describe('getTerminalEntryInput', () => {
      it('returns rawInput when present', () => {
        const entry = {
          cmdName: Command.Help,
          args: { positional: [], flags: [], options: {} },
          rawInput: 'help detailed --format=json',
          timestamp: Date.now(),
        };

        expect(getTerminalEntryInput(entry)).toBe(
          'help detailed --format=json',
        );
      });

      it('falls back to cmdName when rawInput is empty', () => {
        const entry = {
          cmdName: Command.Help,
          args: { positional: [], flags: [], options: {} },
          rawInput: '',
          timestamp: Date.now(),
        };

        expect(getTerminalEntryInput(entry)).toBe('help');
      });
    });

    describe('getPastInputStr', () => {
      it('returns rawInput when present', () => {
        const entry = {
          cmdName: Command.Help,
          args: { positional: [], flags: [], options: {} },
          rawInput: 'help detailed',
          timestamp: Date.now(),
        };

        expect(getPastInputStr(entry)).toBe('help detailed');
      });

      it('falls back to cmdName when rawInput is empty', () => {
        const entry = {
          cmdName: Command.Help,
          args: { positional: [], flags: [], options: {} },
          rawInput: '',
          timestamp: Date.now(),
        };

        expect(getPastInputStr(entry)).toBe('help');
      });
    });

    describe('getTerminalEntryInput and getPastInputStr parity', () => {
      it('match each other for several entries', () => {
        const entries: CommandEntry[] = [
          {
            cmdName: Command.Help,
            args: { positional: [], flags: [], options: {} },
            rawInput: 'help',
            timestamp: Date.now(),
          },
          {
            cmdName: Command.Help,
            args: {
              positional: ['detailed'],
              flags: [],
              options: {},
            },
            rawInput: 'help detailed',
            timestamp: Date.now(),
          },
          {
            cmdName: Command.Help,
            args: {
              positional: [],
              flags: [],
              options: { format: 'json' },
            },
            rawInput: '',
            timestamp: Date.now(),
          },
        ];

        for (const entry of entries) {
          expect(getPastInputStr(entry)).toBe(getTerminalEntryInput(entry));
        }
      });
    });
  });

  describe('isRecognizedCommand', () => {
    it('returns true for a registered command', () => {
      expect(isRecognizedCommand(Command.Help)).toBe(true);
    });

    it('returns false for an unrecognized cast string', () => {
      expect(isRecognizedCommand('foobar' as Command)).toBe(false);
    });

    it('returns false for an empty string', () => {
      expect(isRecognizedCommand('' as Command)).toBe(false);
    });
  });

  describe('Display Host Functions', () => {
    describe('getDisplayHost', () => {
      beforeEach(() => {
        vi.useFakeTimers();
      });

      afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
      });

      it('returns localhost when window is undefined (server-side)', () => {
        vi.stubGlobal('window', undefined);

        expect(getDisplayHost()).toBe('localhost');
      });

      it('returns full host for regular domains', () => {
        vi.stubGlobal('window', {
          location: { host: 'xav.gwei.site:443' },
        });

        expect(getDisplayHost()).toBe('xav.gwei.site');
      });

      it('returns host without port when no port specified', () => {
        vi.stubGlobal('window', {
          location: { host: 'xav.gwei.site' },
        });

        expect(getDisplayHost()).toBe('xav.gwei.site');
      });

      it('strips first part from IPNS hosts', () => {
        vi.stubGlobal('window', {
          location: {
            host: 'k51qzi5uqu5dkkciu33khkzbcmxtyhn2i3v.ipns.xav.gwei.site',
          },
        });

        expect(getDisplayHost()).toBe('ipns.xav.gwei.site');
      });

      it('strips first part from IPFS hosts', () => {
        vi.stubGlobal('window', {
          location: {
            host: 'bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi.ipfs.xav.gwei.site',
          },
        });

        expect(getDisplayHost()).toBe('ipfs.xav.gwei.site');
      });

      it('returns full host when IPNS/IPFS but no subdomain parts', () => {
        vi.stubGlobal('window', {
          location: {
            host: 'ipns.xav.gwei.site',
          },
        });

        expect(getDisplayHost()).toBe('xav.gwei.site');
      });

      it('handles localhost with port', () => {
        vi.stubGlobal('window', {
          location: { host: 'localhost:3000' },
        });

        expect(getDisplayHost()).toBe('localhost');
      });
    });
  });
});
