/**
 * Native-like scroll-position memory for the app's client-side navigation.
 *
 * The browser's built-in back/forward scroll restoration does not survive
 * this app's hydration sequence (Next.js manages `history.scrollRestoration`
 * itself and re-renders route content asynchronously, so its restore lands
 * before the page can actually scroll, and positions were lost — measured:
 * back landed at y=78 instead of 900). This module remembers the scroll
 * offset per URL in sessionStorage and re-asserts it on popstate for a hold
 * window (~1.5 s) that covers route hydration, exactly like a plain MPA
 * behaves. User wheel/touch input cancels a pending restore immediately.
 *
 * The page scrolls inside the radix ScrollArea viewport (the window itself
 * never scrolls: h-dvh + overflow-hidden shell), so positions are read from
 * and written to that element. The viewport is resolved lazily on every
 * access: it only exists after the client render mounts the ScrollArea, and
 * route swaps can remount it mid-restore.
 *
 * Throughout the hold window `isScrollRestoreActive()` is true: the
 * terminal's boot sequence (prompt focus + scrollIntoView) must not hijack
 * the position back to the top of the page during that window.
 */

const STORAGE_KEY = 'xav-dev-scroll-memory';
const VIEWPORT_SELECTOR = '[data-radix-scroll-area-viewport]';

const getViewport = (): HTMLElement | null =>
  document.querySelector<HTMLElement>(VIEWPORT_SELECTOR);

type ScrollStore = Record<string, number>;

const loadStore = (): ScrollStore => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ScrollStore) : {};
  } catch {
    return {};
  }
};

const saveStore = (store: ScrollStore) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable — memory then lives for the session only */
  }
};

/** Hard cap on the re-assertion window (~1.5 s at 60 fps). Must outlast the
    terminal boot sequence (~1 s of typing that scrolls the prompt into
    view) so its auto-scrolls stay suppressed until the restore is safe. */
const RESTORE_HOLD_FRAMES = 90;

let restoreActive = false;

/** True while a back/forward restore is still settling (see module doc). */
export function isScrollRestoreActive(): boolean {
  return restoreActive;
}

export function installScrollMemory(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const store = loadStore();
  const keyOf = () => `${location.pathname}${location.search}`;
  restoreActive = false;

  // Remember the live offset (rAF-throttled; scroll events fire per frame).
  // The ScrollArea viewport's scroll events don't bubble, so listen in the
  // capture phase and honor only the content viewport: the prompt input also
  // scrolls (its caret), and any other nested scroller would poison the
  // per-URL position.
  let ticking = false;
  const onScroll = (event: Event) => {
    const target = event.target;
    if (
      !(target instanceof HTMLElement) ||
      !target.hasAttribute('data-radix-scroll-area-viewport')
    ) {
      return;
    }
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      store[keyOf()] = target.scrollTop;
      saveStore(store);
    });
  };

  let restoreToken = 0;
  const onPopState = () => {
    const targetY = store[keyOf()] ?? 0;
    const token = ++restoreToken;
    let attempts = 0;
    restoreActive = true;

    const finish = () => {
      if (token === restoreToken) restoreActive = false;
    };

    // Re-assert the remembered offset every frame for the hold window: the
    // route re-renders (and the viewport's content grows) asynchronously
    // after popstate, so a single write right after the event gets
    // overwritten or clamped. Re-asserting a clamped write is a visual
    // no-op. The viewport may not exist yet during early hydration — skip
    // that frame and keep trying until it mounts.
    const step = () => {
      if (token !== restoreToken) return; // superseded or cancelled
      attempts += 1;
      const viewport = getViewport();
      if (viewport) viewport.scrollTop = targetY;
      if (attempts < RESTORE_HOLD_FRAMES) {
        requestAnimationFrame(step);
      } else {
        finish();
      }
    };

    // Never fight the user: any wheel/touch intent cancels the restore.
    const cancel = () => {
      restoreToken += 1;
      restoreActive = false;
    };
    window.addEventListener('wheel', cancel, {
      once: true,
      passive: true,
    });
    window.addEventListener('touchmove', cancel, {
      once: true,
      passive: true,
    });

    requestAnimationFrame(step);
  };

  document.addEventListener('scroll', onScroll, { capture: true });
  window.addEventListener('popstate', onPopState);

  return () => {
    restoreToken += 1;
    restoreActive = false;
    document.removeEventListener('scroll', onScroll, true);
    window.removeEventListener('popstate', onPopState);
  };
}
