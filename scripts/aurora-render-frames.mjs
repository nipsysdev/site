// Offline aurora pre-renderer. Renders the site's aurora shimmer (feTurbulence
// morph + tilt/breathe/pulse + blur) frame by frame into alpha PNGs, which are
// then composed into the looping WebM/VP9 asset served from
// public/aurora/aurora-ready.webm. Deterministic: every animation is frozen
// at exact timestamps (CSS animations via Animation.currentTime, SMIL via
// svg.setCurrentTime), so re-runs reproduce identical frames.
//
// The harness imports src/styles/aurora.css wholesale and mirrors the
// component's SVG structure (aurora-light > aurora-rotate > aurora-breathe >
// ellipse), so position math, tilt and breathe come straight from the
// stylesheet. Only what the video owns outside the live stylesheet is
// declared here: the two <animate> morph children (the live loader renders
// the identical filter frozen), the aurora-pulse keyframes and the canvas
// blur.
//
// Geometry: the harness canvas (1920x1080) represents the site's oversized
// .aurora-canvas-wrap (inset -25% => 1.5x the viewport) of a 1280x720
// viewport. At exact 16:9 every max()/min() vw/vh branch in aurora.css
// coincides, so the render is representative of every aspect ratio.
//
// Full pipeline (run from the repo root; needs playwright-core + chromium):
//   1. node scripts/aurora-render-frames.mjs /tmp/aurora-frames 30 0 360
//   2. python3 scripts/aurora-compose-loop.py /tmp/aurora-frames /tmp/aurora-loop 30 12 2
//   3. ffmpeg -framerate 30 -i /tmp/aurora-loop/frame-%03d.png \
//        -vf "scale=in_range=pc:out_range=pc:out_color_matrix=bt709,format=yuv420p" \
//        -c:v libvpx-vp9 -lossless 0 -crf 22 -b:v 0 -deadline good -cpu-used 2 \
//        -g 300 -colorspace bt709 -color_range pc -an public/aurora/aurora-ready.webm
//   4. Rebuild the poster WebP (public/aurora/aurora-static.webp) with the
//      same harness: a mid-loop timeline frame composited over #f6f2ea
//      (opaque — it doubles as the codec-fallback frame).
//
// The video is deliberately OPAQUE with the theme background (#f6f2ea) baked
// in: the aurora root paints that same solid color behind it and always
// covers it, so alpha would be invisible weight (an alpha encode measured
// ~12 MB vs ~170 KB opaque at the same quality).

import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('..', import.meta.url));

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright-core'));
} catch {
  console.error(
    'playwright-core is not resolvable from this repo.\n' +
      'Install the repo dependencies (`pnpm install`), then make a chromium\n' +
      'build available for it:\n' +
      '  npx playwright install chromium',
  );
  process.exit(1);
}

const outDir = process.argv[2] || 'frames';
const FPS = Number(process.argv[3] || 30);
const start = Number(process.argv[4] || 0);
const end = Number(process.argv[5] || FPS * 12); // default: 12 s of timeline

const auroraCss = readFileSync(`${REPO}/src/styles/aurora.css`, 'utf8');
const themeTokens = JSON.parse(
  readFileSync(`${REPO}/src/constants/theme-tokens.json`, 'utf8'),
);
// Same class-name constant the live component reads (theme tokens pattern).
const auroraSelectors = JSON.parse(
  readFileSync(`${REPO}/src/constants/aurora-selectors.json`, 'utf8'),
);
const auroraRoot = auroraSelectors.auroraRootClass;

// The video timeline owns the pieces that no longer run live on the ready
// state: aurora-pulse is not in aurora.css (the video carries it), and the
// softening blur sits on the loader blob at runtime — here it goes back on
// the canvas wrap it softened in the rendered look. The expand-in one-shot
// has already finished in the real app; the harness keeps only the infinite
// pulse so getAnimations() freezes a clean steady state.
const TIMELINE_OVERRIDES = `
  @keyframes aurora-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.58; transform: scale(1.05); }
  }
  .aurora-canvas-wrap { filter: blur(32px); }
  .${auroraRoot}.is-ready .aurora-canvas-wrap {
    animation: aurora-pulse 9s ease-in-out 0.3s infinite alternate;
  }
`;

// The pre-rendered ready state: the component's exact markup with the morph
// <animate> children present, theme values from theme-tokens.json (the
// tokens behind paper-blue.css).
const HARNESS = `<!doctype html><html><head><style>
  html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
  body { width: 1920px; height: 1080px; }
  ${auroraCss}
  ${TIMELINE_OVERRIDES}
  .${auroraRoot} { position: absolute; inset: 0; width: 1920px; height: 1080px;
    background-color: transparent; }
  /* The harness root IS the oversized canvas, so no -25% inset here. */
  .aurora-canvas-wrap { inset: 0; }
</style></head><body>
<div class="${auroraRoot} is-ready" style="--light-x:70%;--light-y:55%;--aurora-glow:${themeTokens.primary};--glow-alpha:0.6">
  <div class="aurora-drift-wrap">
    <div class="aurora-canvas-wrap">
      <svg role="presentation" viewBox="0 0 1600 900" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="aurora-glow-grad">
            <stop offset="0%" style="stop-color:var(--aurora-glow);stop-opacity:var(--glow-alpha)"></stop>
            <stop offset="100%" style="stop-color:var(--aurora-glow);stop-opacity:0"></stop>
          </radialGradient>
          <filter id="aurora-distort" filterUnits="userSpaceOnUse" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
            <feTurbulence type="turbulence" base-frequency="0.010 0.024" numOctaves="4" seed="7" result="noise">
              <animate attributeName="baseFrequency" dur="14s" values="0.009 0.022; 0.028 0.011; 0.013 0.030; 0.009 0.022" keyTimes="0; 0.33; 0.66; 1" calcMode="spline" keySplines="0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1" repeatCount="indefinite"></animate>
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="190" x-channel-selector="R" y-channel-selector="G">
              <animate attributeName="scale" dur="11s" values="170; 260; 130; 170" keyTimes="0; 0.33; 0.66; 1" calcMode="spline" keySplines="0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1" repeatCount="indefinite"></animate>
            </feDisplacementMap>
          </filter>
        </defs>
        <g class="aurora-light">
          <g class="aurora-rotate">
            <g class="aurora-breathe">
              <ellipse rx="20%" ry="28%" fill="url(#aurora-glow-grad)" filter="url(#aurora-distort)"></ellipse>
            </g>
          </g>
        </g>
      </svg>
    </div>
  </div>
</div>
</body></html>`;

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
await page.setContent(HARNESS, { waitUntil: 'load' });

// Freeze the whole harness at absolute timeline position t (seconds):
// every CSS animation paused at currentTime t, SMIL clock pinned at t.
const freeze = (tt) =>
  new Promise((resolve) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = tt * 1000;
    }
    const svg = document.querySelector('svg');
    if (svg && typeof svg.setCurrentTime === 'function') svg.setCurrentTime(tt);
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
await page.evaluate(freeze, 0);

const padded = String(Math.max(start, end)).length;
for (let k = start; k <= end; k += 1) {
  const t = k / FPS;
  await page.evaluate(freeze, t);
  const file = `${outDir}/frame-${String(k).padStart(padded, '0')}.png`;
  await page.screenshot({ path: file, omitBackground: true });
  if (k % 30 === 0) console.log('rendered', k, `t=${t.toFixed(2)}s`);
}
await browser.close();
console.log('done');
