import type { ReactNode } from 'react';

// Illustration language for the "Why it matters" banners: outline-first
// geometric line art on a 400x220 canvas. Ink (--lsd-text-neutral) carries
// context at reduced weight/opacity, --lsd-primary marks each scene's
// semantic hero element, and the 6/2.5/1.5 stroke hierarchy separates
// hero/structure/tertiary with margin to survive. Terminals are round — an
// illustration choice, distinct from the square-corner chrome rule. Hero
// shapes take a soft fill (0.12) for depth without noise.

export type WhyArtName = 'availability' | 'privacy' | 'ownership';

const SCENES: Record<WhyArtName, ReactNode> = {
  availability: (
    <>
      <g className="text-(--lsd-text-neutral)" strokeWidth={1.5} opacity={0.7}>
        <rect x="44" y="36" width="76" height="104" rx="8" />
        <path d="M36 150 128 26" />
        <path d="M132 88h34" strokeDasharray="10 8" />
        <path d="M172 82l10 12M182 82l-10 12" />
        <path d="M192 88h12" strokeDasharray="10 8" />
      </g>
      <g className="text-(--lsd-primary)" strokeWidth={6}>
        <rect
          x="220"
          y="36"
          width="140"
          height="104"
          rx="12"
          fill="currentColor"
          fillOpacity={0.12}
        />
        <path d="M204 162h172M220 140l-12 22M360 140l12 22" />
      </g>
      <g className="text-(--lsd-primary)" strokeWidth={2.5} opacity={0.7}>
        <path d="M238 72h72M238 90h48" />
        <rect x="238" y="104" width="11" height="14" fill="currentColor" />
      </g>
    </>
  ),
  privacy: (
    <>
      <g className="text-(--lsd-text-neutral)" strokeWidth={1.5} opacity={0.55}>
        <rect
          x="100"
          y="44"
          width="90"
          height="118"
          rx="6"
          transform="rotate(-4 145 103)"
        />
        <rect
          x="114"
          y="58"
          width="90"
          height="118"
          rx="6"
          transform="rotate(2 159 117)"
        />
        <path d="M134 86h54M134 102h54M134 118h36" />
      </g>
      <g className="text-(--lsd-primary)" strokeWidth={6}>
        <path d="M204 120v-10a30 30 0 0 1 60 0v10" />
        <rect
          x="182"
          y="120"
          width="100"
          height="74"
          rx="10"
          fill="currentColor"
          fillOpacity={0.12}
        />
      </g>
      <g className="text-(--lsd-text-neutral)" strokeWidth={2} opacity={0.7}>
        <path d="M392 100h-78" />
        <path d="M322 92l-12 8 12 8" />
        <path d="M292 80v28" />
      </g>
    </>
  ),
  ownership: (
    <>
      <g
        className="text-(--lsd-primary)"
        strokeWidth={6}
        transform="rotate(-8 100 118)"
      >
        <rect
          x="52"
          y="82"
          width="72"
          height="72"
          rx="14"
          fill="currentColor"
          fillOpacity={0.12}
        />
        <rect x="76" y="106" width="24" height="24" rx="6" />
        <path d="M124 118h120" />
        <path d="M216 118v30M244 118v24" />
      </g>
      <g className="text-(--lsd-text-neutral)" strokeWidth={2.5}>
        <rect x="272" y="98" width="48" height="40" rx="20" />
        <path d="M338 98h8a20 20 0 0 1 0 40h-8" />
      </g>
      <g className="text-(--lsd-text-neutral)" strokeWidth={1.5} opacity={0.7}>
        <path d="M326 90l8-10M326 146l8 10" />
      </g>
    </>
  ),
};

type WhyArtProps = {
  name: WhyArtName;
  className?: string;
};

export function WhyArt({ name, className }: WhyArtProps) {
  return (
    <svg
      viewBox="0 0 400 220"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SCENES[name]}
    </svg>
  );
}
