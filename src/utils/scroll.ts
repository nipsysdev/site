/**
 * Smoothly scroll an in-page element into view, respecting reduced-motion.
 * Falls back to instant jump when the user prefers reduced motion or when the
 * element cannot be found. Safe for SSR — only touches the DOM when called.
 */
export function scrollToId(id: string): void {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
