import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockI18n } from '@/__tests__/helpers/terminal-prompt-mocks';
import TerminalPrompt from '@/components/terminal/TerminalPrompt';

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
});
