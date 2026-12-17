import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { vi } from 'vitest';
import {
  $lastDisplayedCommand,
  $terminalHistory,
  $terminalHistoryIdx,
  $terminalInput,
  $terminalInputReadOnly,
  $terminalKeyEvent,
  $terminalPromptRef,
  $terminalSuggestions,
} from '@/stores/terminal-store';

export function createMockKeyboardEvent(
  key: string,
  options: Partial<ReactKeyboardEvent<Element>> = {},
): ReactKeyboardEvent<Element> {
  const event = {
    key,
    altKey: false,
    ctrlKey: false,
    shiftKey: false,
    metaKey: false,
    code: key,
    charCode: 0,
    keyCode: 0,
    which: 0,
    bubbles: false,
    cancelable: false,
    currentTarget: null as unknown as Element,
    target: null as unknown as Element,
    defaultPrevented: false,
    eventPhase: 0,
    isTrusted: true,
    nativeEvent: null as unknown as globalThis.KeyboardEvent,
    isDefaultPrevented: () => false,
    isPropagationStopped: () => false,
    persist: () => {},
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    timeStamp: Date.now(),
    type: 'keydown',
    ...options,
  };
  return event as ReactKeyboardEvent<Element>;
}

export function resetAllStores() {
  $terminalInput.set('');
  $terminalInputReadOnly.set(false);
  $lastDisplayedCommand.set('');
  $terminalHistory.set([]);
  $terminalHistoryIdx.set(-1);
  $terminalSuggestions.set(null);
  $terminalKeyEvent.set(null);
  $terminalPromptRef.set(null);
}
