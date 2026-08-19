'use client';

import { useInView } from '@/hooks/useInView';

type FadeInProps = {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  /** Stagger the transition by this many milliseconds. */
  delay?: number;
};

/**
 * Wraps children in an element that fades + rises into view on scroll.
 * Pair with the `.fade-in` / `.is-visible` classes in globals.css.
 */
export default function FadeIn({
  children,
  as,
  className,
  delay,
}: FadeInProps) {
  const { ref, isInView } = useInView<HTMLElement>();
  const Tag = as ?? 'div';

  const classes = ['fade-in', isInView ? 'is-visible' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      ref={ref}
      className={classes}
      style={
        delay !== undefined ? { transitionDelay: `${delay}ms` } : undefined
      }
    >
      {children}
    </Tag>
  );
}
