import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockI18n } from '@/__tests__/helpers/terminal-prompt-mocks';
import TerminalPrompt, {
  type TerminalPromptRef,
} from '@/components/terminal/TerminalPrompt';

vi.mock('@nanostores/react', () => ({
  useStore: vi.fn((store) => store.get()),
}));

vi.mock('@/stores/terminal-store', async () => {
  return await import('@/__tests__/helpers/terminal-prompt-mocks');
});

vi.mock('@/utils/terminal-utils', async () => {
  return await import('@/__tests__/helpers/terminal-prompt-mocks');
});

import { $lastDisplayedCommand } from '@/stores/terminal-store';

describe('TerminalPrompt', () => {
  const mockLastDisplayedGet = vi.mocked($lastDisplayedCommand.get);

  beforeEach(() => {
    vi.clearAllMocks();
    mockLastDisplayedGet.mockReturnValue('');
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
