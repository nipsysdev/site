import { vi } from 'vitest';
import type { Translator } from '@/i18n/intl';

// Mock atoms mirroring the store atoms TerminalPrompt reads; vi.mock points
// '@/stores/terminal-store' at this module in the TerminalPrompt tests.
export const $terminalInput = {
  get: vi.fn(() => ''),
  set: vi.fn(),
};

export const $terminalInputReadOnly = {
  get: vi.fn(() => false),
};

export const $lastDisplayedCommand = {
  get: vi.fn(() => ''),
  set: vi.fn(),
};

export const $terminalHistoryIdx = {
  get: vi.fn(() => -1),
  set: vi.fn(),
};

export const $terminalKeyEvent = {
  set: vi.fn(),
};

export const $terminalSuggestions = {
  get: vi.fn(() => null),
};

export const getTerminalEntryInput = vi.fn(
  (entry: { cmdName: string }) => entry.cmdName,
);

export const mockI18n = ((key: string) => {
  const translations: Record<string, string> = {
    noMatch: 'No match found',
    placeholder: 'type help to get started',
  };
  return translations[key] ?? key;
}) as Translator;
