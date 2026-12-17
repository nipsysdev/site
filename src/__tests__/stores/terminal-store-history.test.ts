import { allTasks, cleanStores, keepMount } from 'nanostores';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCommandEntry } from '@/__tests__/fixtures/terminal-fixtures';
import { resetAllStores } from '@/__tests__/helpers/terminal-store-test-support';
import {
  $terminalHistory,
  $terminalHistoryIdx,
  $terminalInput,
  setNextHistoryEntry,
  setPreviousHistoryEntry,
  submitTerminalInput,
} from '@/stores/terminal-store';
import { Command } from '@/types/terminal';

describe('terminal-store', () => {
  beforeEach(async () => {
    vi.useFakeTimers();

    keepMount($terminalInput);

    await allTasks();

    await vi.runAllTimersAsync();

    resetAllStores();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanStores($terminalInput);
  });

  describe('History Navigation', () => {
    beforeEach(() => {
      $terminalHistory.set([
        buildCommandEntry({ cmdName: Command.Help, timestamp: 1000 }),
        buildCommandEntry({ cmdName: Command.Whoami, timestamp: 2000 }),
        buildCommandEntry({ cmdName: Command.Contact, timestamp: 3000 }),
      ]);
    });

    describe('setPreviousHistoryEntry', () => {
      it('navigates to most recent entry from initial state (idx -1)', () => {
        $terminalHistoryIdx.set(-1);

        setPreviousHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(2);
        expect($terminalInput.get()).toBe('contact');
      });

      it('navigates to previous entry', () => {
        $terminalHistoryIdx.set(2);

        setPreviousHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(1);
        expect($terminalInput.get()).toBe('whoami');
      });

      it('stops at first entry (idx 0)', () => {
        $terminalHistoryIdx.set(0);

        setPreviousHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(0);
      });

      it('does nothing with empty history', () => {
        $terminalHistory.set([]);
        $terminalHistoryIdx.set(-1);

        setPreviousHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(-1);
      });
    });

    describe('setNextHistoryEntry', () => {
      it('navigates to next entry', () => {
        $terminalHistoryIdx.set(0);

        setNextHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(1);
        expect($terminalInput.get()).toBe('whoami');
      });

      it('navigates through all entries', () => {
        $terminalHistoryIdx.set(1);

        setNextHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(2);
        expect($terminalInput.get()).toBe('contact');
      });

      it('resets at end of history', () => {
        $terminalHistoryIdx.set(2);

        setNextHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(-1);
        expect($terminalInput.get()).toBe('');
      });

      it('does nothing from initial state (idx -1)', () => {
        $terminalHistoryIdx.set(-1);

        setNextHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(-1);
      });

      it('does nothing with empty history', () => {
        $terminalHistory.set([]);
        $terminalHistoryIdx.set(-1);

        setNextHistoryEntry();

        expect($terminalHistoryIdx.get()).toBe(-1);
      });
    });
  });

  describe('Edge Cases', () => {
    it('handles rapid consecutive submissions', () => {
      $terminalInput.set('help');
      submitTerminalInput();

      $terminalInput.set('whoami');
      submitTerminalInput();

      $terminalInput.set('contact');
      submitTerminalInput();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(3);
      expect(history[0].cmdName).toBe(Command.Help);
      expect(history[1].cmdName).toBe(Command.Whoami);
      expect(history[2].cmdName).toBe(Command.Contact);
    });

    it('handles history navigation with commands that have options', () => {
      const entry = buildCommandEntry({
        cmdName: Command.Help,
        args: { positional: ['detailed'], flags: [], options: {} },
        rawInput: 'help detailed',
      });
      $terminalHistory.set([entry]);
      $terminalHistoryIdx.set(-1);

      setPreviousHistoryEntry();

      expect($terminalInput.get()).toBe('help detailed');
    });

    it('handles history navigation with commands that have arguments', () => {
      const entry = buildCommandEntry({
        cmdName: Command.Help,
        args: { positional: [], flags: [], options: { format: 'json' } },
        rawInput: 'help --format=json',
      });
      $terminalHistory.set([entry]);
      $terminalHistoryIdx.set(-1);

      setPreviousHistoryEntry();

      expect($terminalInput.get()).toBe('help --format=json');
    });
  });
});
