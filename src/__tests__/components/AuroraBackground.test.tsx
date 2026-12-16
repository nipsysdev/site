import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AuroraBackground from '@/components/layout/AuroraBackground';
import { $isAppReady } from '@/stores/app-store';

vi.mock('next-intl', async () => await import('@/__tests__/helpers/next-intl'));

const READY_TRANSITION_MS = 300;

describe('AuroraBackground orb roam', () => {
  let rafCallbacks: FrameRequestCallback[];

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
  });

  afterEach(() => {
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
      Math.min(window.innerWidth, window.innerHeight) * 0.25,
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

  it('moves nothing on the loading screen', () => {
    const { container } = render(<AuroraBackground />);
    const root = container.querySelector('.aurora-root') as HTMLElement;

    movePointerTo(window.innerWidth, window.innerHeight);
    runFrames(100);

    expect(root.style.getPropertyValue('--drift-x')).toBe('');
    expect(root.style.getPropertyValue('--drift-y')).toBe('');
  });

  it('moves nothing for reduced-motion users', () => {
    const reducedMotionQuery = vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    window.matchMedia = reducedMotionQuery;
    const root = renderReady();

    movePointerTo(window.innerWidth, window.innerHeight);
    runFrames(100);

    expect(root.style.getPropertyValue('--drift-x')).toBe('');
    expect(root.style.getPropertyValue('--drift-y')).toBe('');
  });
});
