import { act, render } from '@testing-library/react';
import type { MockInstance } from 'vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AuroraBackground from '@/components/layout/AuroraBackground';
import { $isAppReady } from '@/stores/app-store';

vi.mock('next-intl', async () => await import('@/__tests__/helpers/next-intl'));

const READY_TRANSITION_MS = 300;
const SCROLL_RESUME_DELAY_MS = 200;
const REDUCED_MOTION_SEEK_S = 6;

describe('AuroraBackground orb roam', () => {
  let rafCallbacks: FrameRequestCallback[];
  let mediaSpies: MockInstance[] = [];

  const runFrame = () => {
    const callbacks = rafCallbacks;
    rafCallbacks = [];
    for (const callback of callbacks) callback(performance.now());
  };

  const runFrames = (count: number) => {
    for (let frame = 0; frame < count; frame += 1) runFrame();
  };

  const movePointerTo = (x: number, y: number) => {
    // jsdom has no PointerEvent; the handler only reads clientX/clientY, so a
    // MouseEvent typed 'pointermove' exercises the same listener.
    window.dispatchEvent(
      new MouseEvent('pointermove', { clientX: x, clientY: y }),
    );
  };

  const renderReady = () => {
    const { container } = render(<AuroraBackground />);
    act(() => {
      $isAppReady.set(true);
    });
    act(() => {
      vi.advanceTimersByTime(READY_TRANSITION_MS);
    });
    return container.querySelector('.aurora-root') as HTMLElement;
  };

  const driftOf = (root: HTMLElement) => ({
    x: Number.parseFloat(root.style.getPropertyValue('--drift-x')) || 0,
    y: Number.parseFloat(root.style.getPropertyValue('--drift-y')) || 0,
  });

  // The anchor the component itself reads for clamping (theme position, or
  // its centered fallback when the DOM carries no --light-x/--light-y).
  const anchorOf = (root: HTMLElement) => {
    const style = getComputedStyle(root);
    return {
      x:
        ((Number.parseFloat(style.getPropertyValue('--light-x')) || 50) / 100) *
        window.innerWidth,
      y:
        ((Number.parseFloat(style.getPropertyValue('--light-y')) || 50) / 100) *
        window.innerHeight,
    };
  };

  beforeEach(() => {
    vi.useFakeTimers();
    rafCallbacks = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      rafCallbacks.push(callback);
      return rafCallbacks.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    // jsdom has no media backend; keep the pre-rendered loop's play()/pause()
    // gate observable and silent. Restored individually in afterEach — a
    // blanket restoreAllMocks() would also wipe the setup.ts matchMedia mock.
    mediaSpies = [
      vi
        .spyOn(HTMLMediaElement.prototype, 'play')
        .mockImplementation(() => undefined as unknown as Promise<void>),
      vi
        .spyOn(HTMLMediaElement.prototype, 'pause')
        .mockImplementation(() => undefined),
    ];
  });

  afterEach(() => {
    for (const spy of mediaSpies) spy.mockRestore();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    act(() => {
      $isAppReady.set(false);
    });
  });

  it('keeps the glow center inside the viewport from every cursor position', () => {
    const root = renderReady();
    const anchor = anchorOf(root);
    const corners = [
      { x: 0, y: 0 },
      { x: window.innerWidth, y: 0 },
      { x: 0, y: window.innerHeight },
      { x: window.innerWidth, y: window.innerHeight },
      { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    ];

    for (const corner of corners) {
      movePointerTo(corner.x, corner.y);
      runFrames(2000);
      const drift = driftOf(root);
      const center = { x: anchor.x + drift.x, y: anchor.y + drift.y };

      expect(center.x).toBeGreaterThan(0);
      expect(center.x).toBeLessThan(window.innerWidth);
      expect(center.y).toBeGreaterThan(0);
      expect(center.y).toBeLessThan(window.innerHeight);
    }
  });

  it('roams the orb across the viewport toward a far cursor', () => {
    const root = renderReady();
    const anchor = anchorOf(root);

    movePointerTo(window.innerWidth, window.innerHeight);
    runFrames(2000);
    const drift = driftOf(root);
    const travel = Math.hypot(drift.x, drift.y);

    expect(travel).toBeGreaterThan(
      Math.min(window.innerWidth, window.innerHeight) * 0.08,
    );
    expect(travel).toBeLessThan(
      Math.min(window.innerWidth, window.innerHeight) * 0.2,
    );
    expect(anchor.x + drift.x).not.toBeCloseTo(window.innerWidth, 0);
    expect(anchor.y + drift.y).not.toBeCloseTo(window.innerHeight, 0);
  });

  it('stops short of the cursor position (influence, not tracking)', () => {
    const root = renderReady();
    const anchor = anchorOf(root);
    const cursor = { x: window.innerWidth - 1, y: window.innerHeight - 1 };
    movePointerTo(cursor.x, cursor.y);
    runFrames(5000);
    const drift = driftOf(root);
    const center = { x: anchor.x + drift.x, y: anchor.y + drift.y };

    expect(
      Math.hypot(center.x - cursor.x, center.y - cursor.y),
    ).toBeGreaterThan(1);
  });

  it('settles when the mouse stops moving', () => {
    const root = renderReady();

    movePointerTo(window.innerWidth, window.innerHeight);
    runFrames(1000);
    const settled = driftOf(root);
    runFrames(1000);

    const drift = driftOf(root);
    expect(Math.abs(drift.x - settled.x)).toBeLessThan(0.1);
    expect(Math.abs(drift.y - settled.y)).toBeLessThan(0.1);
  });

  it('renders the pulsing turbulence blob on the loading screen', () => {
    const { container } = render(<AuroraBackground />);
    const root = container.querySelector('.aurora-root') as HTMLElement;

    expect(root.className).toContain('is-loading');
    const blob = container.querySelector(
      '.aurora-canvas-wrap > .aurora-loader-blob',
    );
    expect(blob).not.toBeNull();
    // The blob carries the turbulence look...
    expect(blob?.querySelector('feTurbulence')).not.toBeNull();
    // ...but its shape is FROZEN: no <animate> anywhere in the SVG, so the
    // filter rasterizes once and only the CSS pulse (on the wrapper) moves.
    expect(blob?.querySelector('animate')).toBeNull();
    // The pulse must live on the wrapper, never on the SVG itself.
    expect(blob?.querySelector('svg[style]')).toBeNull();
  });

  it('moves nothing on the loading screen', () => {
    const { container } = render(<AuroraBackground />);
    const root = container.querySelector('.aurora-root') as HTMLElement;

    movePointerTo(window.innerWidth, window.innerHeight);
    runFrames(100);

    expect(root.style.getPropertyValue('--drift-x')).toBe('');
    expect(root.style.getPropertyValue('--drift-y')).toBe('');
  });

  it('moves nothing for reduced-motion users', () => {
    // stubGlobal so unstubAllGlobals() in afterEach restores jsdom's
    // matchMedia for the following tests (a plain vi.fn would be wiped by
    // restoreAllMocks and return undefined afterwards).
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const root = renderReady();

    movePointerTo(window.innerWidth, window.innerHeight);
    runFrames(100);

    expect(root.style.getPropertyValue('--drift-x')).toBe('');
    expect(root.style.getPropertyValue('--drift-y')).toBe('');
  });
});

describe('AuroraBackground pre-rendered loop gate', () => {
  let rafCallbacks: FrameRequestCallback[];
  let mediaSpies: MockInstance[] = [];

  const runFrames = (count: number) => {
    for (let frame = 0; frame < count; frame += 1) {
      const callbacks = rafCallbacks;
      rafCallbacks = [];
      for (const callback of callbacks) callback(performance.now());
    }
  };

  const renderReady = () => {
    const { container } = render(<AuroraBackground />);
    const video = container.querySelector('.aurora-video') as HTMLVideoElement;
    const playSpy = vi.spyOn(video, 'play');
    const pauseSpy = vi.spyOn(video, 'pause');
    act(() => {
      $isAppReady.set(true);
    });
    act(() => {
      vi.advanceTimersByTime(READY_TRANSITION_MS);
    });
    return { container, video, playSpy, pauseSpy };
  };

  beforeEach(() => {
    vi.useFakeTimers();
    rafCallbacks = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      rafCallbacks.push(callback);
      return rafCallbacks.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    mediaSpies = [
      vi
        .spyOn(HTMLMediaElement.prototype, 'play')
        .mockImplementation(() => undefined as unknown as Promise<void>),
      vi
        .spyOn(HTMLMediaElement.prototype, 'pause')
        .mockImplementation(() => undefined),
    ];
    // jsdom reports no media data; pretend metadata is loaded so the
    // reduced-motion park can seek immediately.
    Object.defineProperty(HTMLVideoElement.prototype, 'readyState', {
      get: () => 1,
      configurable: true,
    });
  });

  afterEach(() => {
    for (const spy of mediaSpies) spy.mockRestore();
    delete (HTMLVideoElement.prototype as unknown as Record<string, unknown>)
      .readyState;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    act(() => {
      $isAppReady.set(false);
    });
  });

  it('plays the loop once the app is ready', () => {
    const { video, playSpy } = renderReady();
    runFrames(3);

    expect(video.className).toContain('aurora-video');
    expect(playSpy).toHaveBeenCalled();
  });

  it('pauses the loop while the page scrolls, resumes after settling', () => {
    const { playSpy, pauseSpy } = renderReady();
    runFrames(3);
    playSpy.mockClear();
    pauseSpy.mockClear();

    act(() => {
      document.dispatchEvent(new Event('scroll'));
    });
    // The freeze listener toggles `scrolling` through React state.
    act(() => {
      runFrames(3);
    });
    expect(pauseSpy).toHaveBeenCalled();

    playSpy.mockClear();
    pauseSpy.mockClear();
    act(() => {
      vi.advanceTimersByTime(SCROLL_RESUME_DELAY_MS + 10);
    });
    act(() => {
      runFrames(3);
    });
    expect(playSpy).toHaveBeenCalled();
  });

  it('parks on a mid-loop frame instead of playing for reduced-motion users', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const { video, playSpy, pauseSpy } = renderReady();
    runFrames(3);

    expect(pauseSpy).toHaveBeenCalled();
    expect(playSpy).not.toHaveBeenCalled();
    expect(video.currentTime).toBe(REDUCED_MOTION_SEEK_S);
  });
});

describe('AuroraBackground right-click and native-media suppression', () => {
  let mediaSpies: MockInstance[] = [];

  const renderVideo = () => {
    const { container } = render(<AuroraBackground />);
    return container.querySelector('.aurora-video') as HTMLVideoElement;
  };

  beforeEach(() => {
    // jsdom has no media backend; silence the playback gate's pause() call
    // the same way the describes above do.
    mediaSpies = [
      vi
        .spyOn(HTMLMediaElement.prototype, 'play')
        .mockImplementation(() => undefined as unknown as Promise<void>),
      vi
        .spyOn(HTMLMediaElement.prototype, 'pause')
        .mockImplementation(() => undefined),
    ];
  });

  afterEach(() => {
    for (const spy of mediaSpies) spy.mockRestore();
    act(() => {
      $isAppReady.set(false);
    });
  });

  it('renders no native controls and suppresses media affordances', () => {
    const video = renderVideo();

    expect(video.hasAttribute('controls')).toBe(false);
    // controlsList has no IDL property in the current TS lib; read the
    // attribute the way the browser would reflect it.
    expect(video.getAttribute('controlslist')).toBe(
      'nodownload nofullscreen noremoteplayback noplaybackrate',
    );
    // jsdom has no disablePictureInPicture IDL property; the React prop
    // renders as the bare attribute.
    expect(video.hasAttribute('disablepictureinpicture')).toBe(true);
  });

  it('prevents the context menu on the video element', () => {
    const video = renderVideo();

    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
    });
    video.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });
});
