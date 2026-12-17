'use client';

import { useIsStatic } from '@/components/StaticOutput';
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
 * Inside StaticOutput's crawler copy the children render in a plain element
 * carrying only the layout classes: crawlers never scroll the reveal into
 * view, so the crawlable markup must not depend on it.
 */
export default function FadeIn({
  children,
  as,
  className,
  delay,
}: FadeInProps) {
  const isStatic = useIsStatic();
  const { ref, isInView } = useInView<HTMLElement>();
  const Tag = as ?? 'div';

  if (isStatic) {
    return <Tag className={className}>{children}</Tag>;
  }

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
