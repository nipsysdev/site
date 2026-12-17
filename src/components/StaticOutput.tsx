'use client';

import { createContext, useContext } from 'react';

interface StaticOutputProps {
  children: React.ReactNode;
}

const StaticOutputContext = createContext({ isStatic: false });

/**
 * Reports whether the calling component is mounted inside StaticOutput's
 * crawler copy. Sections with timers, observers or dialog trees use it to
 * render a plain non-interactive stand-in there instead.
 */
export function useIsStatic() {
  return useContext(StaticOutputContext).isStatic;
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
    <StaticOutputContext.Provider value={{ isStatic: true }}>
      <div aria-hidden="true" inert className="sr-only">
        {children}
      </div>
    </StaticOutputContext.Provider>
  );
}
