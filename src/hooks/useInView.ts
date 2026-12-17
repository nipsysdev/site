import { useEffect, useRef, useState } from 'react';

type UseInViewOptions = {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
};

/**
 * Reports whether an element is in the viewport via IntersectionObserver.
 *
 * The hook only reports visibility; reduced-motion handling lives in CSS.
 * Safe for SSR: stays `false` until an observer can attach on the client.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(
  options?: UseInViewOptions,
): { ref: React.RefObject<T | null>; isInView: boolean } {
  const {
    threshold = 0.15,
    rootMargin = '0px 0px -10% 0px',
    once = true,
  } = options ?? {};
  const ref = useRef<T>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    // No IntersectionObserver available: reveal immediately rather than
    // leaving content hidden forever.
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsInView(true);
            if (once) {
              observer.disconnect();
            }
          } else if (!once) {
            setIsInView(false);
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, once]);

  return { ref, isInView };
}
