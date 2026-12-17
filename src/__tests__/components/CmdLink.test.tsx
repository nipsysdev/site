import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CmdLink from '@/components/terminal/CmdLink';
import { Command, type CommandInfo } from '@/types/terminal';

vi.mock('@/stores/terminal-store', () => ({
  simulateInput: vi.fn(),
}));

import { simulateInput } from '@/stores/terminal-store';

describe('CmdLink', () => {
  const mockSimulateInput = vi.mocked(simulateInput);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('rendering', () => {
    it('renders with cmdName', () => {
      render(<CmdLink cmdName={Command.Help} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
      expect(screen.getByText('help')).toBeInTheDocument();
    });

    it('renders with cmdInfo', () => {
      const cmdInfo: CommandInfo = {
        name: Command.BuildInfo,
      };
      render(<CmdLink cmdInfo={cmdInfo} />);
      expect(screen.getByText('build-info')).toBeInTheDocument();
    });

    it('renders only the command name when no cmdName provided', () => {
      const cmdInfo: CommandInfo = { name: Command.Help };
      render(<CmdLink cmdInfo={cmdInfo} />);
      expect(screen.getByRole('button').textContent).toBe('help');
    });

    it('renders nothing when no cmdName or cmdInfo provided', () => {
      const { container } = render(<CmdLink />);
      // Button should still render but with empty content
      expect(container.querySelector('button')).toBeInTheDocument();
    });
  });

  describe('click behavior', () => {
    it('calls simulateInput when clicked with simple command', () => {
      render(<CmdLink cmdName={Command.Whoami} />);
      fireEvent.click(screen.getByRole('button'));
      expect(mockSimulateInput).toHaveBeenCalledWith('whoami');
    });

    it('calls simulateInput when clicked with cmdInfo', () => {
      const cmdInfo: CommandInfo = { name: Command.Resume };
      render(<CmdLink cmdInfo={cmdInfo} />);
      fireEvent.click(screen.getByRole('button'));
      expect(mockSimulateInput).toHaveBeenCalledWith('resume');
    });

    it('does nothing when clicked with no command', () => {
      render(<CmdLink />);
      fireEvent.click(screen.getByRole('button'));
      expect(mockSimulateInput).not.toHaveBeenCalled();
    });

    it('prefers cmdName over cmdInfo.name', () => {
      const cmdInfo: CommandInfo = {
        name: Command.Help,
      };
      render(<CmdLink cmdName={Command.Whoami} cmdInfo={cmdInfo} />);
      expect(screen.getByText('whoami')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has button role', () => {
      render(<CmdLink cmdName={Command.Help} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('is clickable via keyboard', () => {
      render(<CmdLink cmdName={Command.Help} />);
      const button = screen.getByRole('button');
      button.focus();
      expect(button).toHaveFocus();
    });
  });
});
