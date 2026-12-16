'use client';

import { useStore } from '@nanostores/react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { $isAppReady } from '@/stores/app-store';

type AuroraPhase = 'loading' | 'transitioning' | 'ready';

/* Mouse-influence roam for the orb (ready state only). Influence, not
   pursuit: the orb seeks a point 60% of the way from the viewport center
   toward the cursor, clamped so the glow center stays inside the viewport,
   then eased frame by frame with lerp so it settles instead of snapping. */
const DRIFT_FACTOR = 0.6; // share of the cursor's offset from the viewport center the orb seeks
const DRIFT_EASING = 0.05; // lerp approach per frame; lower = softer settle over the longer travel
const VIEWPORT_MARGIN_RATIO = 0.1; // glow center kept this far inside each viewport edge

type Point = { x: number; y: number };
type ViewportSize = { width: number; height: number };

const clampToRange = (value: number, min: number, max: number) =>
  min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));

export default function AuroraBackground() {
  const isAppReady = useStore($isAppReady);
  const tLoading = useTranslations('Loading');
  const rootRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<AuroraPhase>('loading');

  useEffect(() => {
    if (!isAppReady) return;
    // Phase 1: shrink to 0 at loading position
    setPhase('transitioning');
    // Phase 2: after shrink completes, teleport position + expand back
    const timer = setTimeout(() => setPhase('ready'), 300);
    return () => clearTimeout(timer);
  }, [isAppReady]);

  useEffect(() => {
    if (phase !== 'ready') return;
    const root = rootRef.current;
    if (!root) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Reduced motion: the orb stays static — no listeners, no drift loop.
    if (media.matches) return;

    let rafId = 0;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    // The glow's resting center is the theme's --light-x/--light-y position;
    // clamping is relative to it so the orb can roam wide without leaving
    // the screen even from an off-center anchor. Falls back to a centered
    // anchor when the theme vars are unavailable (e.g. test DOM).
    const readAnchor = (): Point => {
      const style = getComputedStyle(root);
      const xPercent = Number.parseFloat(style.getPropertyValue('--light-x'));
      const yPercent = Number.parseFloat(style.getPropertyValue('--light-y'));
      return {
        x:
          ((Number.isFinite(xPercent) ? xPercent : 50) / 100) *
          window.innerWidth,
        y:
          ((Number.isFinite(yPercent) ? yPercent : 50) / 100) *
          window.innerHeight,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      const viewport: ViewportSize = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      const margin =
        Math.min(viewport.width, viewport.height) * VIEWPORT_MARGIN_RATIO;
      const anchor = readAnchor();
      const target: Point = {
        x: clampToRange(
          (event.clientX - viewport.width / 2) * DRIFT_FACTOR,
          margin - anchor.x,
          viewport.width - margin - anchor.x,
        ),
        y: clampToRange(
          (event.clientY - viewport.height / 2) * DRIFT_FACTOR,
          margin - anchor.y,
          viewport.height - margin - anchor.y,
        ),
      };
      targetX = target.x;
      targetY = target.y;
    };

    const stop = () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
      root.style.removeProperty('--drift-x');
      root.style.removeProperty('--drift-y');
    };

    // Reduced motion switched on mid-session: drop the drift at once.
    const onMotionPreferenceChange = () => {
      if (media.matches) stop();
    };

    const tick = () => {
      currentX += (targetX - currentX) * DRIFT_EASING;
      currentY += (targetY - currentY) * DRIFT_EASING;
      root.style.setProperty('--drift-x', `${currentX.toFixed(2)}px`);
      root.style.setProperty('--drift-y', `${currentY.toFixed(2)}px`);
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove);
    media.addEventListener('change', onMotionPreferenceChange);
    rafId = requestAnimationFrame(tick);

    return stop;
  }, [phase]);

  return (
    <div aria-hidden="true" ref={rootRef} className={`aurora-root is-${phase}`}>
      {/* Mouse-influence drift layer: see .aurora-drift-wrap in aurora.css */}
      <div className="aurora-drift-wrap">
        {/* Layer 1: blurred glow (CSS blur on oversized wrapper) */}
        <div className="aurora-canvas-wrap">
          <svg
            role="presentation"
            viewBox="0 0 1600 900"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="aurora-glow-grad">
                <stop
                  offset="0%"
                  style={{
                    stopColor: 'var(--aurora-glow)',
                    stopOpacity: 'var(--glow-alpha)',
                  }}
                />
                <stop
                  offset="100%"
                  style={{
                    stopColor: 'var(--aurora-glow)',
                    stopOpacity: 0,
                  }}
                />
              </radialGradient>
              {/* Distortion filter — NO feGaussianBlur here (CSS handles blur) */}
              <filter
                id="aurora-distort"
                filterUnits="userSpaceOnUse"
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence
                  type="turbulence"
                  baseFrequency="0.010 0.024"
                  numOctaves={4}
                  seed={7}
                  result="noise"
                >
                  {/* Animate the noise scale so the displacement morphs the blob
                    organically over time (lava-lamp / metaball behaviour).
                    x and y frequencies swing WIDE + asymmetric for a pronounced,
                    non-uniform morph. */}
                  <animate
                    attributeName="baseFrequency"
                    dur="14s"
                    values="0.009 0.022; 0.028 0.011; 0.013 0.030; 0.009 0.022"
                    keyTimes="0; 0.33; 0.66; 1"
                    calcMode="spline"
                    keySplines="0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale={190}
                  xChannelSelector="R"
                  yChannelSelector="G"
                >
                  {/* Breathe the displacement depth on a different cycle than the
                    turbulence so the blob varies in both shape AND wobble. */}
                  <animate
                    attributeName="scale"
                    dur="11s"
                    values="170; 260; 130; 170"
                    keyTimes="0; 0.33; 0.66; 1"
                    calcMode="spline"
                    keySplines="0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1"
                    repeatCount="indefinite"
                  />
                </feDisplacementMap>
              </filter>
            </defs>
            <g className="aurora-light">
              <g className="aurora-rotate">
                <g className="aurora-breathe">
                  <ellipse
                    rx="20%"
                    ry="28%"
                    fill="url(#aurora-glow-grad)"
                    filter="url(#aurora-distort)"
                  />
                </g>
              </g>
            </g>
          </svg>
        </div>
      </div>

      {phase === 'loading' && (
        <div className="aurora-loading-text">
          <span>{tLoading('pleaseWait')}</span>
        </div>
      )}
    </div>
  );
}
