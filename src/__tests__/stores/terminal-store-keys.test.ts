import { allTasks, cleanStores, keepMount } from 'nanostores';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCommandEntry } from '@/__tests__/fixtures/terminal-fixtures';
import {
  createMockKeyboardEvent,
  resetAllStores,
} from '@/__tests__/helpers/terminal-store-test-support';
import {
  $terminalHistory,
  $terminalHistoryIdx,
  $terminalInput,
  $terminalInputReadOnly,
  $terminalKeyEvent,
  $terminalSuggestions,
  autocomplete,
} from '@/stores/terminal-store';
import { Key } from '@/types/keyboard';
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

  describe('autocomplete', () => {
    it('completes to single matching command', () => {
      $terminalInput.set('hel');

      autocomplete();

      expect($terminalInput.get()).toBe('help');
    });

    it('completes "who" to whoami', () => {
      $terminalInput.set('who');

      autocomplete();

      expect($terminalInput.get()).toBe('whoami');
    });

    it('shows suggestions for multiple matches', () => {
      $terminalInput.set('w');

      autocomplete();

      const suggestions = $terminalSuggestions.get();
      expect(suggestions).not.toBeNull();
      expect(suggestions?.length).toBeGreaterThan(1);
      expect(suggestions).toContain('whoami');
    });

    it('shows empty suggestions for no matches', () => {
      $terminalInput.set('xyz');

      autocomplete();

      const suggestions = $terminalSuggestions.get();
      expect(suggestions).not.toBeNull();
      expect(suggestions).toEqual([]);
    });

    it('shows all commands for empty input', () => {
      $terminalInput.set('');

      autocomplete();

      const suggestions = $terminalSuggestions.get();
      expect(suggestions).not.toBeNull();
      expect(suggestions?.length).toBeGreaterThan(1);
    });

    it('completes build-info command', () => {
      $terminalInput.set('build');

      autocomplete();

      expect($terminalInput.get()).toBe('build-info');
    });
  });

  describe('Keyboard Event Effects', () => {
    it('submits input on Enter key', async () => {
      $terminalInput.set('help');
      $terminalHistory.set([]);

      $terminalKeyEvent.set(createMockKeyboardEvent(Key.Enter));

      await allTasks();
      await vi.runAllTimersAsync();

      const history = $terminalHistory.get();
      expect(history).toHaveLength(1);
      expect(history[0].cmdName).toBe(Command.Help);
    });

    it('does not submit when read-only', async () => {
      $terminalInput.set('help');
      $terminalInputReadOnly.set(true);
      $terminalHistory.set([]);

      $terminalKeyEvent.set(createMockKeyboardEvent(Key.Enter));

      await allTasks();
      await vi.runAllTimersAsync();

      expect($terminalHistory.get()).toHaveLength(0);
    });

    it('clears suggestions on any key event', async () => {
      $terminalSuggestions.set(['suggestion1', 'suggestion2']);

      $terminalKeyEvent.set(createMockKeyboardEvent('a'));

      await allTasks();
      await vi.runAllTimersAsync();

      expect($terminalSuggestions.get()).toBeNull();
    });

    it('resets and submits on Ctrl+C', async () => {
      $terminalInput.set('some typing');
      $terminalHistory.set([]);

      $terminalKeyEvent.set(createMockKeyboardEvent(Key.c, { ctrlKey: true }));

      await allTasks();
      await vi.runAllTimersAsync();

      expect($terminalInput.get()).toBe('');
      const history = $terminalHistory.get();
      expect(history).toHaveLength(1);
      expect(history[0].cmdName).toBe('');
    });

    it('navigates history on ArrowUp', async () => {
      $terminalHistory.set([
        buildCommandEntry({ cmdName: Command.Help }),
        buildCommandEntry({ cmdName: Command.Whoami }),
      ]);
      $terminalHistoryIdx.set(-1);

      $terminalKeyEvent.set(createMockKeyboardEvent(Key.ArrowUp));

      await allTasks();
      await vi.runAllTimersAsync();

      expect($terminalHistoryIdx.get()).toBe(1);
      expect($terminalInput.get()).toBe('whoami');
    });

    it('navigates history on ArrowDown', async () => {
      $terminalHistory.set([
        buildCommandEntry({ cmdName: Command.Help }),
        buildCommandEntry({ cmdName: Command.Whoami }),
      ]);
      $terminalHistoryIdx.set(0);

      $terminalKeyEvent.set(createMockKeyboardEvent(Key.ArrowDown));

      await allTasks();
      await vi.runAllTimersAsync();

      expect($terminalHistoryIdx.get()).toBe(1);
      expect($terminalInput.get()).toBe('whoami');
    });

    it('triggers autocomplete on Tab', async () => {
      $terminalInput.set('hel');

      const event = createMockKeyboardEvent(Key.Tab);
      $terminalKeyEvent.set(event);

      await allTasks();
      await vi.runAllTimersAsync();

      expect($terminalInput.get()).toBe('help');
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });
});
