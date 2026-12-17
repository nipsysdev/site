import { allTasks, cleanStores, keepMount } from 'nanostores';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCommandEntry } from '@/__tests__/fixtures/terminal-fixtures';
import { resetAllStores } from '@/__tests__/helpers/terminal-store-test-support';
import {
  $lastDisplayedCommand,
  $terminalHistory,
  $terminalHistoryIdx,
  $terminalInput,
  $terminalInputReadOnly,
  $terminalPromptRef,
  $terminalSuggestions,
  resetTerminalInput,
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

  describe('Store Reset Behavior', () => {
    it('resets all stores to initial state after operations', () => {
      $terminalInput.set('some command');
      $terminalHistory.set([buildCommandEntry({ cmdName: Command.Help })]);
      $terminalHistoryIdx.set(0);
      $terminalSuggestions.set(['help', 'whoami']);
      $terminalInputReadOnly.set(true);

      resetAllStores();

      expect($terminalInput.get()).toBe('');
      expect($terminalHistory.get()).toEqual([]);
      expect($terminalHistoryIdx.get()).toBe(-1);
      expect($terminalSuggestions.get()).toBeNull();
      expect($terminalInputReadOnly.get()).toBe(false);
    });

    it('maintains clean state between test operations', () => {
      $terminalInput.set('test');
      submitTerminalInput();

      resetAllStores();

      expect($terminalInput.get()).toBe('');
      expect($terminalHistory.get()).toEqual([]);
    });
  });

  describe('resetTerminalInput', () => {
    it('clears terminal input', () => {
      $terminalInput.set('some input');

      resetTerminalInput();

      expect($terminalInput.get()).toBe('');
    });

    it('resets history index to -1', () => {
      $terminalHistoryIdx.set(5);

      resetTerminalInput();

      expect($terminalHistoryIdx.get()).toBe(-1);
    });

    it('does not modify history', () => {
      const history = [buildCommandEntry({ cmdName: Command.Help })];
      $terminalHistory.set(history);

      resetTerminalInput();

      expect($terminalHistory.get()).toEqual(history);
    });
  });

  describe('submitTerminalInput', () => {
    it('adds entry to history for valid command', () => {
      $terminalInput.set('help');
      $terminalHistory.set([]);

      submitTerminalInput();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(1);
      expect(history[0].cmdName).toBe(Command.Help);
    });

    it('clears the draft and echoes the command after submission', () => {
      $terminalInput.set('help');

      submitTerminalInput();

      expect($terminalInput.get()).toBe('');
      expect($lastDisplayedCommand.get()).toBe('help');
    });

    it('blurs the prompt ref after submission', () => {
      const blur = vi.fn();
      $terminalPromptRef.set({
        current: {
          blur,
          focus: vi.fn(),
          scrollIntoView: vi.fn(),
          setCursorToIdx: vi.fn(),
        },
      } as unknown as {
        current: {
          blur: () => void;
          focus: () => void;
          scrollIntoView: () => void;
          setCursorToIdx: (index: number) => void;
        } | null;
      });
      $terminalInput.set('help');

      submitTerminalInput();

      expect(blur).toHaveBeenCalled();
      expect($terminalInput.get()).toBe('');
    });

    it('sets $lastDisplayedCommand to the submitted value before blur', () => {
      $terminalInput.set('whoami');
      $lastDisplayedCommand.set('welcome');

      submitTerminalInput();

      expect($lastDisplayedCommand.get()).toBe('whoami');
      expect($terminalInput.get()).toBe('');
    });

    it('adds entry to existing history', () => {
      $terminalHistory.set([buildCommandEntry({ cmdName: Command.Whoami })]);
      $terminalInput.set('contact');

      submitTerminalInput();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(2);
      expect(history[1].cmdName).toBe(Command.Contact);
    });

    it('handles unknown command', () => {
      $terminalInput.set('unknown-command');

      submitTerminalInput();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(1);
      expect(history[0].cmdName).toBe('unknown-command');
    });

    it('handles empty input', () => {
      $terminalInput.set('');

      submitTerminalInput();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(1);
      expect(history[0].cmdName).toBe('');
      expect($terminalInput.get()).toBe('');
      expect($lastDisplayedCommand.get()).toBe('');
    });

    it('echoes the submitted command without a trailing space', () => {
      $terminalInput.set('welcome');

      submitTerminalInput();

      expect($terminalInput.get()).toBe('');
      expect($lastDisplayedCommand.get()).toBe('welcome');
    });

    it('trims surrounding whitespace from the echoed command', () => {
      $terminalInput.set('help -l ');

      submitTerminalInput();

      expect($terminalInput.get()).toBe('');
      expect($lastDisplayedCommand.get()).toBe('help -l');
    });

    it('records the original rawInput without trailing space in history', () => {
      $terminalInput.set('welcome');

      submitTerminalInput();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(1);
      expect(history[0].rawInput).toBe('welcome');
    });
  });
});
