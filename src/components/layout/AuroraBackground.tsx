'use client';

import { useStore } from '@nanostores/react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { $isAppReady } from '@/stores/app-store';

type AuroraPhase = 'loading' | 'transitioning' | 'ready';

/* Mouse-influence roam for the orb (ready state only). Influence, not
   pursuit: the orb seeks a point 20% of the way from the viewport center
   toward the cursor, clamped so the glow center stays inside the viewport,
   then eased frame by frame with lerp so it settles instead of snapping.
   Both values are damped on purpose: a low seek share and a low easing
   keep the response slow and soft instead of twitchy. */
const DRIFT_FACTOR = 0.2; // share of the cursor's offset from the viewport center the orb seeks
const DRIFT_EASING = 0.012; // lerp approach per frame; lower = softer settle over the longer travel
const VIEWPORT_MARGIN_RATIO = 0.1; // glow center kept this far inside each viewport edge
const SCROLL_RESUME_DELAY_MS = 200; // idle time after the last scroll event before the aurora unfreezes
const REDUCED_MOTION_SEEK_S = 6; // static frame the video parks on for reduced-motion users (mid-loop)

type Point = { x: number; y: number };
type ViewportSize = { width: number; height: number };

const clampToRange = (value: number, min: number, max: number) =>
  min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));

export default function AuroraBackground() {
  const isAppReady = useStore($isAppReady);
  const tLoading = useTranslations('Loading');
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<AuroraPhase>('loading');
  const [scrolling, setScrolling] = useState(false);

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

  // Freeze the aurora while the page scrolls. The pre-rendered video owns
  // all aurora motion now, so freezing it is a single video.pause() (plus
  // pausing the phase CSS animations that still run on the canvas wrapper).
  // The JS scroll detector toggles is-scrolling on the root for the duration
  // of the gesture (+200 ms of settle); the video effect below reacts to it.
  useEffect(() => {
    let timer = 0;
    let frozen = false;

    const freeze = () => {
      if (frozen) return;
      frozen = true;
      setScrolling(true);
    };

    const unfreeze = () => {
      if (!frozen) return;
      frozen = false;
      setScrolling(false);
    };

    // Wheel and touchmove start the freeze before the first scroll event
    // arrives (any gesture means page motion is coming).
    const extendFreeze = () => {
      freeze();
      window.clearTimeout(timer);
      timer = window.setTimeout(unfreeze, SCROLL_RESUME_DELAY_MS);
    };

    // Scroll events from the content viewport freeze the aurora (the radix
    // ScrollArea viewport's scroll events don't bubble — a capture-phase
    // listener on document catches them anyway). Other scrollers are
    // ignored: the prompt input also scrolls (its caret), and freezing on
    // every keystroke would stutter the video.
    const onDocumentScroll = (event: Event) => {
      const target = event.target;
      const isContentViewport =
        target instanceof HTMLElement &&
        target.hasAttribute('data-radix-scroll-area-viewport');
      if (!isContentViewport && target !== document) return;
      extendFreeze();
    };

    const onVisibilityChange = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === 'hidden') freeze();
      else unfreeze();
    };

    document.addEventListener('scroll', onDocumentScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener('wheel', extendFreeze, { passive: true });
    document.addEventListener('touchmove', extendFreeze, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('scroll', onDocumentScroll, {
        capture: true,
      });
      window.removeEventListener('wheel', extendFreeze);
      document.removeEventListener('touchmove', extendFreeze);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Video playback gate: the pre-rendered loop plays only in the ready
  // phase, only with motion allowed, and pauses while the page scrolls or
  // is hidden (the scroll freeze above toggles `scrolling`, which covers
  // the hidden case through its visibilitychange handler). Reduced-motion
  // users get the same frame parked mid-loop instead of a playing video.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reducedMotion) {
      // Park on a mid-loop frame: identical still to the poster, but honest
      // even if the poster was never fetched.
      const park = () => {
        try {
          video.currentTime = REDUCED_MOTION_SEEK_S;
        } catch {
          /* not seekable yet — the poster still covers the visual */
        }
      };
      video.pause();
      if (video.readyState >= 1) park();
      else video.addEventListener('loadedmetadata', park, { once: true });
      return;
    }

    if (phase !== 'ready' || scrolling) {
      video.pause();
      return;
    }
    // jsdom and some browsers return undefined from play(); only chain .catch
    // on a real promise (autoplay policy rejections are non-fatal).
    const request = video.play();
    if (request && typeof request.catch === 'function') {
      request.catch(() => undefined);
    }
  }, [phase, scrolling]);

  // Capture-phase right-click blocker on the video element itself. The React
  // onContextMenu prop handles the bubble phase; this listener runs first
  // (capture) so handlers registered on inner video sub-elements cannot see
  // the event before it is stopped, and stopPropagation keeps it from
  // bubbling further up the tree.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const blockContextMenu = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };
    video.addEventListener('contextmenu', blockContextMenu, {
      capture: true,
    });
    return () => {
      video.removeEventListener('contextmenu', blockContextMenu, {
        capture: true,
      });
    };
  }, []);

  // If the browser cannot play the pre-rendered loop (old codec support),
  // fall back to the static frame so the glow never disappears entirely.
  const onVideoError = () => {
    rootRef.current?.classList.add('is-video-unavailable');
  };

  return (
    <div
      aria-hidden="true"
      ref={rootRef}
      className={`aurora-root is-${phase}${scrolling ? ' is-scrolling' : ''}`}
    >
      {/* Mouse-influence drift layer: see .aurora-drift-wrap in aurora.css */}
      <div className="aurora-drift-wrap">
        <div className="aurora-canvas-wrap">
          {/* Loading/transitioning blob: the original feTurbulence look with
              the shape FROZEN — the filter is byte-identical to the old live
              morph minus its two <animate> children (the shape-changing part;
              nothing else ever mutates it, so the browser rasterizes the
              displaced blob exactly once). The tilt sweep, breathe drift and
              the heavy pulse still animate exactly as in the original
              loading screen; the video below owns the ready-state motion and
              the blob unmounts at ready. */}
          {(phase === 'loading' || phase === 'transitioning') && (
            <div className="aurora-loader-blob">
              <svg
                role="presentation"
                viewBox="0 0 1600 900"
                width="100%"
                height="100%"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <radialGradient id="aurora-loader-grad">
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
                  <filter
                    id="aurora-loader-distort"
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
                    />
                    <feDisplacementMap
                      in="SourceGraphic"
                      in2="noise"
                      scale={190}
                      xChannelSelector="R"
                      yChannelSelector="G"
                    />
                  </filter>
                </defs>
                <g className="aurora-light">
                  <g className="aurora-rotate">
                    <g className="aurora-breathe">
                      <ellipse
                        rx="20%"
                        ry="28%"
                        fill="url(#aurora-loader-grad)"
                        filter="url(#aurora-loader-distort)"
                      />
                    </g>
                  </g>
                </g>
              </svg>
            </div>
          )}
          {/* Pre-rendered aurora. The live SVG feTurbulence + CSS blur cost
              Firefox ~6 FPS at idle (full-screen blur re-evaluated ~14x/s);
              the shimmer is now baked offline into a looping WebM (VP9) and
              the browser only decodes/scales it. The static WebP is the
              codec-fallback frame; the video owns the ready-state
              morph/pulse/tilt/breathe timeline. Scroll-following (this drift
              layer) stays real code. */}
          {/* biome-ignore lint/performance/noImgElement: decorative background
              frame behind all content; next/image adds markup and lazy logic
              this fixed, cover-scaled decorative layer must not have */}
          <img
            className="aurora-static"
            src="/aurora/aurora-static.webp"
            alt=""
          />
          {/* Right-click and native-media affordances are disabled: the aurora
              is decorative chrome, not a media player. onContextMenu covers
              the normal bubble path; the capture-phase listener below also
              blocks handlers attached deeper in the video's shadow content.
              controlsList/disablePictureInPicture suppress the browser's
              native menu entries; the `controls` attribute is intentionally
              absent so no native UI ever mounts. */}
          <video
            className="aurora-video"
            src="/aurora/aurora-ready.webm"
            poster="/aurora/aurora-static.webp"
            muted
            loop
            playsInline
            preload="auto"
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            disablePictureInPicture
            onContextMenu={(event) => event.preventDefault()}
            onError={onVideoError}
            ref={videoRef}
          />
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
