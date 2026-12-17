import { useStore } from '@nanostores/react';
import { Typography } from '@nipsys/lsd';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { Translator } from '@/i18n/intl';
import {
  $lastDisplayedCommand,
  $terminalHistoryIdx,
  $terminalInput,
  $terminalInputReadOnly,
  $terminalKeyEvent,
  $terminalSuggestions,
} from '@/stores/terminal-store';
import type { CommandEntry } from '@/types/terminal';
import { isScrollRestoreActive } from '@/utils/scroll-memory';
import { getTerminalEntryInput } from '@/utils/terminal-utils';

/** The block cursor is 9px wide (see .prompt-cursor in globals.css). */
const CURSOR_WIDTH_PX = 9;

export interface TerminalPromptRef {
  focus: () => void;
  blur: () => void;
  scrollIntoView: () => void;
  setCursorToIdx: (index: number) => void;
}

interface Props {
  i18n: Translator;
  entry?: CommandEntry;
}

const TerminalPrompt = forwardRef<TerminalPromptRef, Props>(
  ({ i18n, entry }, ref) => {
    const input = useStore($terminalInput);
    const lastDisplayed = useStore($lastDisplayedCommand);
    const suggestions = useStore($terminalSuggestions);
    const isReadOnly = useStore($terminalInputReadOnly);

    const inputRef = useRef<HTMLInputElement>(null);
    const mirrorRef = useRef<HTMLSpanElement>(null);
    const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
      undefined,
    );
    const [isFocused, setIsFocused] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [caretLeft, setCaretLeft] = useState(0);
    const [inputWidth, setInputWidth] = useState(Infinity);

    // While the input holds focus it shows the draft being typed; while idle
    // it shows the last executed command as the prompt's echo.
    const value = entry
      ? getTerminalEntryInput(entry)
      : isFocused
        ? input
        : lastDisplayed;

    // Measure the caret offset from a mirror span that renders the same text
    // with the same inherited font, instead of estimating it from font metrics.
    // biome-ignore lint/correctness/useExhaustiveDependencies: the effect re-measures whenever the rendered text (value) changes
    useLayoutEffect(() => {
      const mirror = mirrorRef.current;
      if (!mirror) return;
      setCaretLeft(mirror.getBoundingClientRect().width);
      const inputEl = inputRef.current;
      if (inputEl) setScrollLeft(inputEl.scrollLeft);
    }, [value]);

    useEffect(() => {
      const el = inputRef.current;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => {
        setInputWidth(el.clientWidth);
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    useEffect(
      () => () => {
        clearTimeout(typingTimer.current);
      },
      [],
    );

    const focus = () => {
      // A back/forward restore is settling the remembered scroll offset;
      // focusing must not scroll the prompt into view over it.
      inputRef.current?.focus({
        preventScroll: isScrollRestoreActive(),
      });
    };

    const blur = () => {
      inputRef.current?.blur();
    };

    const scrollIntoView = () => {
      // Skip while a back/forward scroll restore is settling (see
      // scroll-memory): the boot sequence must not pull the page back here.
      if (isScrollRestoreActive()) return;
      const input = inputRef.current;
      if (!input) return;
      const rect = input.getBoundingClientRect();
      const fullyVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
      if (!fullyVisible) input.scrollIntoView({ behavior: 'smooth' });
    };

    const setCursorToIdx = (index: number) => {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.setSelectionRange(index, index);
        }
      }, 10);
    };

    useImperativeHandle(ref, () => ({
      focus,
      blur,
      scrollIntoView,
      setCursorToIdx,
    }));

    const handleTyping = () => {
      setIsTyping(true);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setIsTyping(false), 400);
    };

    const caretOverflows =
      caretLeft - scrollLeft + CURSOR_WIDTH_PX > inputWidth;

    const showCursor = !entry && (isFocused || !caretOverflows);

    return (
      <>
        <div className="flex w-full items-center gap-x-(--lsd-spacing-small) text-lg cursor-pointer">
          <span className="leading-none text-(--lsd-primary)">$</span>
          <div className="relative flex-1">
            <input
              ref={inputRef}
              value={value}
              id="prompt"
              type="text"
              spellCheck="false"
              placeholder={i18n('placeholder')}
              readOnly={isReadOnly || !!entry}
              style={{ caretColor: 'transparent' }}
              onChange={(e) => {
                $terminalInput.set(e.target.value);
                handleTyping();
              }}
              onKeyDown={(e) => $terminalKeyEvent.set(e)}
              onScroll={(e) => setScrollLeft(e.currentTarget.scrollLeft)}
              onBeforeInput={() => $terminalHistoryIdx.set(-1)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
            <span
              ref={mirrorRef}
              aria-hidden="true"
              className="invisible pointer-events-none absolute top-0 left-0 whitespace-pre"
            >
              {value}
            </span>
            {showCursor && (
              <span
                aria-hidden="true"
                className={
                  !isFocused
                    ? 'prompt-cursor prompt-cursor--hollow'
                    : isTyping
                      ? 'prompt-cursor prompt-cursor--solid'
                      : 'prompt-cursor'
                }
                style={{
                  left: `${caretLeft - scrollLeft}px`,
                }}
              />
            )}
          </div>
        </div>
        <div className="flex items-start">
          {!entry &&
            suggestions &&
            (!suggestions.length ? (
              i18n('noMatch')
            ) : (
              <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 w-full">
                {suggestions.map((s) => (
                  <Typography
                    key={s}
                    variant="subtitle4"
                    className="opacity-60"
                  >
                    {s}
                  </Typography>
                ))}
              </div>
            ))}
        </div>

        <style jsx>{`
          input {
            &,
            &:focus {
              all: unset;
            }
            flex: 1 1 auto;
            width: inherit;
            caret-color: transparent;
          }
        `}</style>
      </>
    );
  },
);

TerminalPrompt.displayName = 'TerminalPrompt';

export default TerminalPrompt;
