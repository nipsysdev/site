import { atom, effect } from 'nanostores';
import type { KeyboardEvent, RefObject } from 'react';
import type { TerminalPromptRef } from '@/components/terminal/TerminalPrompt';
import { Commands } from '@/constants/commands';
import { Key } from '@/types/keyboard';
import type { CommandEntry } from '@/types/terminal';
import { isScrollRestoreActive } from '@/utils/scroll-memory';
import { getPastInputStr, parseTerminalEntry } from '@/utils/terminal-utils';

export const $terminalInput = atom('');
export const $terminalInputReadOnly = atom(false);
export const $lastDisplayedCommand = atom<string>('');
export const $terminalHistory = atom<CommandEntry[]>([]);
export const $terminalHistoryIdx = atom(-1);
export const $terminalSuggestions = atom<string[] | null>(null);
export const $terminalKeyEvent = atom<KeyboardEvent | null>(null);
export const $terminalPromptRef =
  atom<RefObject<TerminalPromptRef | null> | null>(null);

effect($terminalKeyEvent, (event) => {
  const isReadOnly = $terminalInputReadOnly.get();
  if (!event || isReadOnly) return;

  $terminalSuggestions.set(null);

  if (event.ctrlKey && event.key === Key.c) {
    resetTerminalInput();
    submitTerminalInput();
    return;
  }

  switch (event.key) {
    case Key.Enter:
      $terminalKeyEvent.set(null);
      submitTerminalInput();
      break;
    case Key.ArrowUp:
      setPreviousHistoryEntry();
      break;
    case Key.ArrowDown:
      setNextHistoryEntry();
      break;
    case Key.Tab:
      event.preventDefault();
      autocomplete();
  }
});

export function resetTerminalInput() {
  $terminalInput.set('');
  $terminalHistoryIdx.set(-1);
}

export function submitTerminalInput() {
  const currentInput = $terminalInput.get();
  const currentHistory = $terminalHistory.get();
  const terminalPromptRef = $terminalPromptRef.get();
  const parsed = parseTerminalEntry(currentInput);

  $terminalHistory.set([...currentHistory, parsed]);
  // Ensure the displayed command has a trailing space so the unfocused cursor
  // sits one character to the right of the last letter ($ welcome █ not $ welcome█)
  let displayedValue = $terminalInput.get();
  if (displayedValue && !displayedValue.endsWith(' ')) {
    displayedValue = `${displayedValue} `;
    $terminalInput.set(displayedValue);
  }
  $lastDisplayedCommand.set(displayedValue);
  $terminalPromptRef.get()?.current?.blur();
  setTimeout(() => {
    // A back/forward restore is settling the remembered scroll offset; the
    // boot sequence must not pull the page back to the prompt.
    if (!isScrollRestoreActive()) {
      terminalPromptRef?.current?.scrollIntoView();
    }
  }, 100);
}

export function simulateInput(input: string) {
  let i = 0;
  $terminalInputReadOnly.set(true);

  const addChar = (cmd: string) => {
    if (!cmd || i >= cmd.length) {
      submitTerminalInput();
      $terminalInputReadOnly.set(false);
      return;
    }
    const currentInput = $terminalInput.get();
    $terminalInput.set(currentInput + cmd.charAt(i));
    i++;

    setTimeout(() => {
      addChar(cmd);
      if (i < cmd.length) {
        $terminalPromptRef.get()?.current?.focus();
      }
    }, 50);
  };

  $terminalInput.set('');
  addChar(input);
}

export function initializeTerminal(command: string) {
  $terminalHistory.set([]);
  $terminalHistoryIdx.set(-1);
  simulateInput(command);
}

export function setPreviousHistoryEntry() {
  const history = $terminalHistory.get();
  const historyIdx = $terminalHistoryIdx.get();
  if (!history.length || historyIdx === 0) return;
  const idx = historyIdx === -1 ? history.length - 1 : historyIdx - 1;
  const inputStr = getPastInputStr(history[idx]);
  $terminalInput.set(inputStr);
  $terminalPromptRef.get()?.current?.setCursorToIdx(inputStr.length);
  $terminalHistoryIdx.set(idx);
}

export function setNextHistoryEntry() {
  const history = $terminalHistory.get();
  const historyIdx = $terminalHistoryIdx.get();
  if (!history.length || historyIdx === -1) return;
  let idx = historyIdx;

  if (idx === history.length - 1) {
    resetTerminalInput();
    return;
  }

  idx++;
  const inputStr = getPastInputStr(history[idx]);
  $terminalInput.set(inputStr);
  $terminalPromptRef.get()?.current?.setCursorToIdx(inputStr.length);
  $terminalHistoryIdx.set(idx);
}

/** Command names are completed only before the first space — nothing else autocompletes. */
export function autocomplete() {
  const input = $terminalInput.get();

  if (input.includes(' ')) {
    $terminalSuggestions.set(null);
    return;
  }

  const matchedCmds = Commands.map((cmd) => cmd.name).filter((cmd) =>
    cmd.startsWith(input),
  );
  if (matchedCmds.length === 1) {
    $terminalInput.set(matchedCmds[0]);
    return;
  }
  $terminalSuggestions.set(matchedCmds);
  // Skip while a back/forward scroll restore is settling (see scroll-memory).
  if (!isScrollRestoreActive()) {
    $terminalPromptRef.get()?.current?.scrollIntoView();
  }
}
