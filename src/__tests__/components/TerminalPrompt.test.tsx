import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockI18n } from '@/__tests__/helpers/terminal-prompt-mocks';
import TerminalPrompt from '@/components/terminal/TerminalPrompt';
import type { Translator } from '@/i18n/intl';
import type { CommandEntry } from '@/types/terminal';
import { Command } from '@/types/terminal';

vi.mock('@nanostores/react', () => ({
  useStore: vi.fn((store) => store.get()),
}));

vi.mock('@/stores/terminal-store', async () => {
  return await import('@/__tests__/helpers/terminal-prompt-mocks');
});

vi.mock('@/utils/terminal-utils', async () => {
  return await import('@/__tests__/helpers/terminal-prompt-mocks');
});

import {
  $lastDisplayedCommand,
  $terminalInput,
  $terminalInputReadOnly,
  $terminalSuggestions,
} from '@/stores/terminal-store';

describe('TerminalPrompt', () => {
  const mockInputGet = vi.mocked($terminalInput.get);
  const mockReadOnlyGet = vi.mocked($terminalInputReadOnly.get);
  const mockSuggestionsGet = vi.mocked($terminalSuggestions.get);
  const mockLastDisplayedGet = vi.mocked($lastDisplayedCommand.get);

  beforeEach(() => {
    vi.clearAllMocks();
    mockInputGet.mockReturnValue('');
    mockReadOnlyGet.mockReturnValue(false);
    mockSuggestionsGet.mockReturnValue(null);
    mockLastDisplayedGet.mockReturnValue('');
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('rendering', () => {
    it('renders the $ prefix glyph', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.getByText('$')).toBeInTheDocument();
    });

    it('does not render the old visitor@host:path prefix', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.queryByText(/visitor@localhost/)).not.toBeInTheDocument();
    });

    it('renders an input field', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('renders the English placeholder from i18n', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(
        screen.getByPlaceholderText('type help to get started'),
      ).toBeInTheDocument();
    });

    it('renders the French placeholder from i18n', () => {
      const mockI18nFr = ((key: string) =>
        key === 'placeholder'
          ? 'tapez help pour commencer'
          : key) as Translator;
      render(<TerminalPrompt i18n={mockI18nFr} />);
      expect(
        screen.getByPlaceholderText('tapez help pour commencer'),
      ).toBeInTheDocument();
    });

    it('displays the draft from the store while focused', () => {
      mockInputGet.mockReturnValue('help');
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      expect(input).toHaveValue('help');
    });

    it('renders entry input when entry is provided', () => {
      const entry: CommandEntry = {
        timestamp: Date.now(),
        cmdName: Command.Help,
        args: { positional: [], flags: [], options: {} },
        rawInput: 'help',
      };
      render(<TerminalPrompt i18n={mockI18n} entry={entry} />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveValue('help');
    });

    it('input is read-only when entry is provided', () => {
      const entry: CommandEntry = {
        timestamp: Date.now(),
        cmdName: Command.Help,
        args: { positional: [], flags: [], options: {} },
        rawInput: 'help',
      };
      render(<TerminalPrompt i18n={mockI18n} entry={entry} />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('readonly');
    });

    it('input is read-only when store says read-only', () => {
      mockReadOnlyGet.mockReturnValue(true);
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('readonly');
    });
  });

  describe('block cursor', () => {
    it('renders hollow cursor when unfocused', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      const cursor = document.querySelector('.prompt-cursor');
      expect(cursor).toBeInTheDocument();
      expect(cursor).toHaveClass('prompt-cursor--hollow');
    });

    it('renders solid+blinking cursor when focused and idle', () => {
      vi.useFakeTimers();
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);

      // Wait past the typing timer (400ms) so isTyping settles to false.
      vi.advanceTimersByTime(500);

      const cursor = document.querySelector('.prompt-cursor');
      expect(cursor).toBeInTheDocument();
      expect(cursor).not.toHaveClass('prompt-cursor--solid');
      expect(cursor).not.toHaveClass('prompt-cursor--hollow');
      vi.useRealTimers();
    });

    it('transitions from hollow to solid on focus', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      const cursorBefore = document.querySelector('.prompt-cursor');
      expect(cursorBefore).toHaveClass('prompt-cursor--hollow');

      const input = screen.getByRole('textbox');
      fireEvent.focus(input);

      const cursorAfter = document.querySelector('.prompt-cursor');
      expect(cursorAfter).toBeInTheDocument();
      expect(cursorAfter).not.toHaveClass('prompt-cursor--hollow');
    });

    it('does not render the block cursor for entry echoes', () => {
      const entry: CommandEntry = {
        timestamp: Date.now(),
        cmdName: Command.Help,
        args: { positional: [], flags: [], options: {} },
        rawInput: 'help',
      };
      render(<TerminalPrompt i18n={mockI18n} entry={entry} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      expect(document.querySelector('.prompt-cursor')).not.toBeInTheDocument();
    });
  });

  describe('suggestions', () => {
    it('does not show suggestions when null', () => {
      mockSuggestionsGet.mockReturnValue(null);
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.queryByText('No match found')).not.toBeInTheDocument();
    });

    it('shows "no match" when suggestions is empty array', () => {
      mockSuggestionsGet.mockReturnValue([]);
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.getByText('No match found')).toBeInTheDocument();
    });

    it('shows suggestions list when suggestions exist', () => {
      mockSuggestionsGet.mockReturnValue(['help', 'whoami', 'contact']);
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.getByText('help')).toBeInTheDocument();
      expect(screen.getByText('whoami')).toBeInTheDocument();
      expect(screen.getByText('contact')).toBeInTheDocument();
    });

    it('does not show suggestions when entry is provided', () => {
      mockSuggestionsGet.mockReturnValue(['help', 'whoami']);
      const entry: CommandEntry = {
        timestamp: Date.now(),
        cmdName: Command.Help,
        args: { positional: [], flags: [], options: {} },
        rawInput: 'help',
      };
      const { container } = render(
        <TerminalPrompt i18n={mockI18n} entry={entry} />,
      );
      expect(container.querySelector('.grid')).toBeNull();
    });
  });
});
