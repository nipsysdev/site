'use client';

import { Typography } from '@nipsys/lsd';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import FadeIn from '@/components/home/FadeIn';
import { TECH_ICON_NAMES, TechIcon } from '@/components/home/tech-icons';
import { useIsStatic } from '@/components/StaticOutput';
import { FOCUS_RING } from '@/constants/focus-ring';
import { useInView } from '@/hooks/useInView';

const AUTO_ADVANCE_MS = 4000;
const TECH_COUNT = TECH_ICON_NAMES.length;
const PANEL_ID = 'techstack-panel';

export default function TechStackSection() {
  const isStatic = useIsStatic();
  // The crawler copy gets a plain list instead of tabs: no timer, no
  // IntersectionObserver, nothing interactive.
  if (isStatic) return <StaticTechStack />;
  return <InteractiveTechStack />;
}

/** Plain list of every entry, for the crawler copy inside StaticOutput. */
function StaticTechStack() {
  const t = useTranslations('HomePage');

  return (
    <section className="ml-auto w-full max-w-(--lsd-content-width) text-left">
      <div className="flex flex-col gap-(--lsd-spacing-base)">
        <Typography as="h2" variant="h1">
          {t('techStack.heading')}
        </Typography>
        <Typography
          as="p"
          variant="body1"
          className="font-proportional text-muted"
        >
          {t('techStack.lede')}
        </Typography>
      </div>
      <ul className="m-0 mt-(--lsd-spacing-largest) flex list-none flex-col gap-(--lsd-spacing-base) p-0">
        {TECH_ICON_NAMES.map((name) => (
          <li key={name} className="flex flex-col gap-(--lsd-spacing-smallest)">
            <Typography as="span" variant="label2" className="text-muted">
              {t(`techStack.items.${name}.label`)}
            </Typography>
            <Typography as="p" variant="body1" className="font-proportional">
              {t(`techStack.items.${name}.what`)}
            </Typography>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InteractiveTechStack() {
  const t = useTranslations('HomePage');

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { ref: viewRef, isInView } = useInView<HTMLElement>({ once: false });

  // Detect reduced-motion preference and react to OS-level changes.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Pause while the pointer is over the section or keyboard focus is inside it.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const handleEnter = () => setIsHovered(true);
    const handleLeave = () => setIsHovered(false);
    const handleFocusIn = () => setIsFocusWithin(true);
    const handleFocusOut = () => setIsFocusWithin(false);

    node.addEventListener('mouseenter', handleEnter);
    node.addEventListener('mouseleave', handleLeave);
    node.addEventListener('focusin', handleFocusIn);
    node.addEventListener('focusout', handleFocusOut);
    return () => {
      node.removeEventListener('mouseenter', handleEnter);
      node.removeEventListener('mouseleave', handleLeave);
      node.removeEventListener('focusin', handleFocusIn);
      node.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const isPaused =
    isHovered ||
    isFocusWithin ||
    prefersReducedMotion ||
    !isInView ||
    hasInteracted;

  /**
   * Auto-advance. WCAG 2.2.2 pause mechanisms, in lieu of a visible control:
   * rotation is fully disabled under reduced motion, pauses while hovered or
   * keyboard-focused, and stops permanently after the user selects a tab
   * (covers touch, where hover doesn't exist and focus-on-tap is unreliable).
   */
  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % TECH_COUNT);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [isPaused]);

  const select = useCallback((index: number) => {
    setActiveIndex(((index % TECH_COUNT) + TECH_COUNT) % TECH_COUNT);
  }, []);

  const userSelect = useCallback((index: number) => {
    setHasInteracted(true);
    setActiveIndex(((index % TECH_COUNT) + TECH_COUNT) % TECH_COUNT);
  }, []);

  // WAI-ARIA tabs pattern: arrow keys (and Home/End) move selection and focus.
  const handleTablistKeyDown = (event: React.KeyboardEvent) => {
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = activeIndex + 1;
    else if (event.key === 'ArrowLeft') next = activeIndex - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TECH_COUNT - 1;
    if (next === null) return;
    event.preventDefault();
    const index = ((next % TECH_COUNT) + TECH_COUNT) % TECH_COUNT;
    userSelect(index);
    tabRefs.current[index]?.focus();
  };

  const activeName = TECH_ICON_NAMES[activeIndex];

  return (
    <section
      ref={(el) => {
        sectionRef.current = el;
        viewRef.current = el;
      }}
      className="text-left ml-auto w-full max-w-(--lsd-content-width)"
    >
      <FadeIn className="flex flex-col gap-(--lsd-spacing-largest)">
        <div className="flex flex-col gap-(--lsd-spacing-base)">
          <Typography as="h2" variant="h1">
            {t('techStack.heading')}
          </Typography>
          <Typography
            as="p"
            variant="body1"
            className="font-proportional text-muted"
          >
            {t('techStack.lede')}
          </Typography>
        </div>

        {/* Selector row (navigation + progress) */}
        <div
          role="tablist"
          aria-label={t('techStack.heading')}
          onKeyDown={handleTablistKeyDown}
          className="flex flex-wrap items-start justify-start gap-x-(--lsd-spacing-base) gap-y-(--lsd-spacing-small)"
        >
          {TECH_ICON_NAMES.map((name, i) => {
            const isActive = i === activeIndex;
            const label = t(`techStack.items.${name}.label`);
            return (
              <button
                key={name}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`techstack-tab-${name}`}
                aria-selected={isActive}
                aria-controls={PANEL_ID}
                aria-label={label}
                tabIndex={isActive ? 0 : -1}
                onClick={() => userSelect(i)}
                onMouseEnter={() => select(i)}
                onFocus={() => select(i)}
                className={`group flex cursor-pointer flex-col items-center gap-(--lsd-spacing-smallest) p-(--lsd-spacing-smallest) ${FOCUS_RING}`}
              >
                <TechIcon
                  name={name}
                  size={30}
                  className={
                    isActive
                      ? 'text-(--lsd-primary) transition-colors'
                      : 'text-(--lsd-text-muted) transition-colors group-hover:text-(--lsd-text-neutral)'
                  }
                />
              </button>
            );
          })}
        </div>

        {/* Spotlight panel (the focused technology) */}
        <div
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={`techstack-tab-${activeName}`}
        >
          <div
            key={activeIndex}
            className="tech-spotlight-content flex flex-row items-start gap-(--lsd-spacing-largest)"
          >
            <TechIcon
              name={activeName}
              size={64}
              className="text-(--lsd-text-neutral)"
            />
            {/* Every entry shares one grid cell, so the panel keeps the height
                of the longest text and nothing below it moves on a change. */}
            <div className="grid min-w-0 flex-1">
              {TECH_ICON_NAMES.map((name, i) => {
                const isActive = i === activeIndex;
                return (
                  <div
                    key={name}
                    id={`techstack-entry-${name}`}
                    aria-hidden={!isActive}
                    className={`col-start-1 row-start-1 flex flex-col gap-(--lsd-spacing-smallest) ${isActive ? '' : 'invisible'}`}
                  >
                    <Typography
                      as="span"
                      variant="label2"
                      className="text-muted"
                    >
                      {t(`techStack.items.${name}.label`)}
                    </Typography>
                    <Typography
                      as="p"
                      variant="body1"
                      className="font-proportional"
                    >
                      {t(`techStack.items.${name}.what`)}
                    </Typography>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
