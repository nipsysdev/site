interface StaticOutputProps {
  children: React.ReactNode;
}

/**
 * Crawlable stand-in for the client-only terminal output. `sr-only` keeps the
 * text in the accessibility/DOM tree for crawlers; `inert` is essential —
 * without it every interactive descendant (tabs, links, buttons) inside the
 * hidden copy stays keyboard-focusable, creating invisible focus traps.
 */
export default function StaticOutput({ children }: StaticOutputProps) {
  return (
    <div aria-hidden="true" inert className="sr-only">
      {children}
    </div>
  );
}
