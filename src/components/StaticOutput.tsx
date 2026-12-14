interface StaticOutputProps {
  children: React.ReactNode;
}

/**
 * Crawlable stand-in for the client-only terminal output. The hidden copy
 * exists for search engines: `aria-hidden` and `inert` keep it out of the
 * accessibility tree and the tab order (screen-reader users read the visible
 * interface, which carries the full texts through its dialogs), while
 * crawlers still index its text.
 */
export default function StaticOutput({ children }: StaticOutputProps) {
  return (
    <div aria-hidden="true" inert className="sr-only">
      {children}
    </div>
  );
}
