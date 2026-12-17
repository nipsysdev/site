import { allTasks, cleanStores, keepMount } from 'nanostores';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetAllStores } from '@/__tests__/helpers/terminal-store-test-support';
import {
  $lastDisplayedCommand,
  $terminalHistory,
  $terminalInput,
  $terminalInputReadOnly,
  simulateInput,
} from '@/stores/terminal-store';
import { Command } from '@/types/terminal';

describe('simulateInput function', () => {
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

  it('types characters one by one with 50ms delay', async () => {
    $terminalInput.set('');
    $terminalHistory.set([]);

    simulateInput('help');

    expect($terminalInputReadOnly.get()).toBe(true);

    expect($terminalInput.get()).toBe('h');

    await vi.advanceTimersByTimeAsync(50);
    expect($terminalInput.get()).toBe('he');

    await vi.advanceTimersByTimeAsync(50);
    expect($terminalInput.get()).toBe('hel');

    await vi.advanceTimersByTimeAsync(50);
    expect($terminalInput.get()).toBe('help');

    await vi.advanceTimersByTimeAsync(50);
    // Single-prompt model: the draft is cleared after submit and the command
    // just executed lives in $lastDisplayedCommand; the prompt is blurred so
    // the idle echo shows it.
    expect($terminalInput.get()).toBe('');
    expect($lastDisplayedCommand.get()).toBe('help');
    expect($terminalInputReadOnly.get()).toBe(false);

    const history = $terminalHistory.get();
    expect(history).toHaveLength(1);
    expect(history[0].cmdName).toBe(Command.Help);
  });

  it('sets input to read-only during simulation', () => {
    $terminalInput.set('');
    $terminalInputReadOnly.set(false);

    simulateInput('test');

    expect($terminalInputReadOnly.get()).toBe(true);
  });

  it('releases read-only after completion', async () => {
    $terminalInput.set('');
    $terminalInputReadOnly.set(false);

    simulateInput('test');

    expect($terminalInputReadOnly.get()).toBe(true);

    await vi.advanceTimersByTimeAsync(300);

    expect($terminalInputReadOnly.get()).toBe(false);
  });

  it('clears input before starting', async () => {
    $terminalInput.set('existing text');

    simulateInput('help');

    expect($terminalInput.get()).toBe('h');
  });

  it('handles empty string', async () => {
    $terminalHistory.set([]);

    simulateInput('');

    await vi.advanceTimersByTimeAsync(100);

    expect($terminalInputReadOnly.get()).toBe(false);
    expect($terminalHistory.get()).toHaveLength(1);
  });
});
