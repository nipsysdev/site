import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TerminalPrompt, {
  type TerminalPromptRef,
} from '@/components/terminal/TerminalPrompt';
import type { CommandEntry } from '@/types/terminal';
import { Command } from '@/types/terminal';

vi.mock('@nanostores/react', () => ({
  useStore: vi.fn((store) => store.get()),
}));

vi.mock('@/stores/terminal-store', () => ({
  $terminalInput: {
    get: vi.fn(() => ''),
    set: vi.fn(),
  },
  $terminalInputReadOnly: {
    get: vi.fn(() => false),
  },
  $lastDisplayedCommand: {
    get: vi.fn(() => ''),
    set: vi.fn(),
  },
  $terminalHistoryIdx: {
    get: vi.fn(() => -1),
    set: vi.fn(),
  },
  $terminalKeyEvent: {
    set: vi.fn(),
  },
  $terminalSuggestions: {
    get: vi.fn(() => null),
  },
}));

vi.mock('@/utils/terminal-utils', () => ({
  getTerminalEntryInput: vi.fn((entry) => entry.cmdName),
}));

import type { Translator } from '@/i18n/intl';
import {
  $lastDisplayedCommand,
  $terminalInput,
  $terminalInputReadOnly,
  $terminalKeyEvent,
  $terminalSuggestions,
} from '@/stores/terminal-store';

describe('TerminalPrompt', () => {
  const mockInputGet = vi.mocked($terminalInput.get);
  const mockInputSet = vi.mocked($terminalInput.set);
  const mockReadOnlyGet = vi.mocked($terminalInputReadOnly.get);
  const mockKeyEventSet = vi.mocked($terminalKeyEvent.set);
  const mockSuggestionsGet = vi.mocked($terminalSuggestions.get);
  const mockLastDisplayedGet = vi.mocked($lastDisplayedCommand.get);
  const mockLastDisplayedSet = vi.mocked($lastDisplayedCommand.set);

  const mockI18n = ((key: string) => {
    const translations: Record<string, string> = {
      noMatch: 'No match found',
      placeholder: 'type help to get started',
    };
    return translations[key] ?? key;
  }) as Translator;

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

  describe('user interactions', () => {
    it('updates store on input change', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'whoami' } });
      expect(mockInputSet).toHaveBeenCalledWith('whoami');
    });

    it('sets key event on keydown', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(mockKeyEventSet).toHaveBeenCalled();
    });
  });

  describe('idle echo vs draft display (focus-driven)', () => {
    it('shows the last executed command when unfocused', () => {
      mockLastDisplayedGet.mockReturnValue('whoami');
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.getByRole('textbox')).toHaveValue('whoami');
    });

    it('shows an empty draft when focused with nothing typed', () => {
      mockLastDisplayedGet.mockReturnValue('whoami');
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      expect(input).toHaveValue('');
    });

    it('switches back to the echo when focus leaves', () => {
      mockLastDisplayedGet.mockReturnValue('whoami');
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      expect(input).toHaveValue('');
      fireEvent.blur(input);
      expect(input).toHaveValue('whoami');
    });

    it('does not write any store on focus or blur', () => {
      render(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      fireEvent.blur(input);
      expect(mockInputSet).not.toHaveBeenCalled();
      expect(mockLastDisplayedSet).not.toHaveBeenCalled();
    });

    it('shows the echo from the store for entry-less idle state with no history', () => {
      mockLastDisplayedGet.mockReturnValue('');
      render(<TerminalPrompt i18n={mockI18n} />);
      expect(screen.getByRole('textbox')).toHaveValue('');
    });
  });

  describe('caret position (measured from a mirror span)', () => {
    // Renders the mirror span with a measured text width and reports input
    // clientWidth through an immediately-firing ResizeObserver so overflow
    // behavior is testable in jsdom.
    class ImmediateResizeObserver {
      callback: ResizeObserverCallback;
      observe = (el: Element) => {
        this.callback([], this as unknown as ResizeObserver);
        void el;
      };
      disconnect = vi.fn();
      unobserve = vi.fn();
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }
    }

    const mockMirrorWidth = (width: number) => {
      const mirror = document.querySelector('.invisible');
      expect(mirror).not.toBeNull();
      vi.spyOn(mirror as Element, 'getBoundingClientRect').mockReturnValue({
        width,
        height: 0,
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect);
    };

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('places the caret at the measured text width', () => {
      mockLastDisplayedGet.mockReturnValue('whoami');
      const { rerender } = render(<TerminalPrompt i18n={mockI18n} />);
      mockMirrorWidth(128);
      // Changing the displayed value re-runs the measuring effect.
      mockLastDisplayedGet.mockReturnValue('whoami ');
      rerender(<TerminalPrompt i18n={mockI18n} />);
      expect(document.querySelector('.prompt-cursor')).toHaveStyle({
        left: '128px',
      });
    });

    it('hides the caret when the measured position overflows the input width', () => {
      vi.stubGlobal('ResizeObserver', ImmediateResizeObserver);
      mockLastDisplayedGet.mockReturnValue('whoami');
      const { rerender } = render(<TerminalPrompt i18n={mockI18n} />);
      mockMirrorWidth(400);
      mockLastDisplayedGet.mockReturnValue('whoami ');
      rerender(<TerminalPrompt i18n={mockI18n} />);
      // clientWidth is 0 in jsdom, so the caret at 400px overflows and is
      // hidden while unfocused.
      expect(document.querySelector('.prompt-cursor')).not.toBeInTheDocument();
    });

    it('keeps the caret visible when focused even if it overflows', () => {
      vi.stubGlobal('ResizeObserver', ImmediateResizeObserver);
      mockLastDisplayedGet.mockReturnValue('whoami');
      const { container, rerender } = render(
        <TerminalPrompt i18n={mockI18n} />,
      );
      mockMirrorWidth(400);
      mockLastDisplayedGet.mockReturnValue('whoami ');
      rerender(<TerminalPrompt i18n={mockI18n} />);
      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      const cursor = container.querySelector('.prompt-cursor');
      expect(cursor).toBeInTheDocument();
      expect(cursor).toHaveStyle({ left: '400px' });
    });

    it('renders the mirror span with the same text as the input', () => {
      mockLastDisplayedGet.mockReturnValue('welcome');
      render(<TerminalPrompt i18n={mockI18n} />);
      const mirror = document.querySelector('.invisible');
      expect(mirror).toHaveTextContent('welcome');
    });
  });

  describe('ref methods', () => {
    it('exposes focus method', async () => {
      const ref = createRef<TerminalPromptRef>();
      render(<TerminalPrompt i18n={mockI18n} ref={ref} />);

      const input = screen.getByRole('textbox');
      const focusSpy = vi.spyOn(input, 'focus');

      ref.current?.focus();
      expect(focusSpy).toHaveBeenCalled();
    });

    it('exposes blur method', async () => {
      const ref = createRef<TerminalPromptRef>();
      render(<TerminalPrompt i18n={mockI18n} ref={ref} />);

      const input = screen.getByRole('textbox');
      const blurSpy = vi.spyOn(input, 'blur');

      ref.current?.blur();
      expect(blurSpy).toHaveBeenCalled();
    });

    it('exposes scrollIntoView method — scrolls only when offscreen', async () => {
      const ref = createRef<TerminalPromptRef>();
      render(<TerminalPrompt i18n={mockI18n} ref={ref} />);

      const input = screen.getByRole('textbox');
      const scrollSpy = vi.spyOn(input, 'scrollIntoView');

      vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        bottom: 40,
        left: 0,
        right: 300,
        width: 300,
        height: 40,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect);
      ref.current?.scrollIntoView();
      expect(scrollSpy).not.toHaveBeenCalled();

      vi.mocked(input.getBoundingClientRect).mockReturnValue({
        top: window.innerHeight + 10,
        bottom: window.innerHeight + 50,
        left: 0,
        right: 300,
        width: 300,
        height: 40,
        x: 0,
        y: window.innerHeight + 10,
        toJSON: () => ({}),
      } as DOMRect);
      ref.current?.scrollIntoView();
      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth' });
    });

    it('exposes setCursorToIdx method', async () => {
      vi.useFakeTimers();

      mockLastDisplayedGet.mockReturnValue('help --format=json');

      const ref = createRef<TerminalPromptRef>();
      render(<TerminalPrompt i18n={mockI18n} ref={ref} />);

      const input = screen.getByRole('textbox') as HTMLInputElement;

      expect(input.value).toBe('help --format=json');

      ref.current?.setCursorToIdx(5);

      await vi.advanceTimersByTimeAsync(20);

      expect(input.selectionStart).toBe(5);
      expect(input.selectionEnd).toBe(5);

      vi.useRealTimers();
    });
  });
});
