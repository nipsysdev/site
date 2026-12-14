'use client';

import { useStore } from '@nanostores/react';
import { Button, SidebarTrigger, useSidebar } from '@nipsys/lsd';
import { useLocale, useTranslations } from 'next-intl';
import { Fragment, useEffect, useRef, useState } from 'react';
import TerminalPrompt, {
  type TerminalPromptRef,
} from '@/components/terminal/TerminalPrompt';
import { LangLabels } from '@/constants/lang';
import { Routes } from '@/constants/routes';
import { Link, usePathname, useRouter } from '@/i18n/intl';
import { $isAppReady } from '@/stores/app-store';
import { $terminalPromptRef } from '@/stores/terminal-store';

/** Shared class fragments — extracted to keep the mobile/desktop branches DRY. */
const HEADER_BASE = 'sticky top-0 z-20 flex w-full items-center';
const INNER_BASE =
  'mx-auto w-full max-w-(--lsd-shell-width) px-(--lsd-spacing-base)';
/**
 * Chrome bottom edge. The 1px width (border-b) is reserved at all times so
 * toggling never shifts layout — only the color swaps. The idle and solid
 * fragments must never be applied together: they set the same property, and
 * between same-property utilities the CSS winner is stylesheet order, not
 * class order.
 */
const CHROME_TRANSITION = 'transition-colors duration-200';
const CHROME_BG = 'bg-(--lsd-foreground)/30';
const CHROME_EDGE_IDLE = 'border-b border-transparent';
const CHROME_EDGE_SOLID = `border-b border-(--lsd-border) ${CHROME_BG}`;
const ACTIVE_TEXT = 'text-(--lsd-primary)';
const INACTIVE_TEXT = 'text-(--lsd-text-secondary)';
/** Focus treatment shared by nav links and language toggles — same fragment
 *  the tech-stack tablist uses. */
const FOCUS_RING =
  'outline-none focus-visible:ring-2 focus-visible:ring-(--lsd-primary) focus-visible:ring-offset-2 focus-visible:ring-offset-(--lsd-primary-content)';

export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();
  const tHeader = useTranslations('Header');
  const tPages = useTranslations('Pages');
  const tTerminal = useTranslations('Terminal');
  const { isMobile } = useSidebar();
  const isAppReady = useStore($isAppReady);
  const [activeLang, setActiveLang] = useState(currentLocale);
  const [hasWindow, setHasWindow] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerPrompt = useRef<TerminalPromptRef>(null);

  /**
   * The app never scrolls the window (h-dvh + overflow-hidden shell) — the
   * content scrolls inside the terminal's ScrollArea viewport. Scroll events
   * don't bubble, so listen in the capture phase. Only the main content
   * viewport is honored: the prompt input also scrolls (its caret), and any
   * other nested scroller would desync the chrome from the page.
   */
  useEffect(() => {
    const handleScroll = (event: Event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.hasAttribute('data-radix-scroll-area-viewport')
      ) {
        setIsScrolled(target.scrollTop > 4);
      }
    };

    document.addEventListener('scroll', handleScroll, {
      capture: true,
      passive: true,
    });
    return () => {
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  // Re-sync with the viewport after route/output changes: the scroll position
  // may persist or reset without a scroll event ever firing.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is an intentional trigger, not a read value
  useEffect(() => {
    const viewport = document.querySelector(
      '[data-radix-scroll-area-viewport]',
    );
    setIsScrolled(viewport instanceof HTMLElement && viewport.scrollTop > 4);
  }, [pathname]);

  useEffect(() => {
    setActiveLang(currentLocale);
  }, [currentLocale]);

  useEffect(() => setHasWindow(typeof window !== 'undefined'), []);

  useEffect(() => {
    if (!hasWindow || !isAppReady) return;
    const timer = setTimeout(() => {
      $terminalPromptRef.set(headerPrompt);
      headerPrompt.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [hasWindow, isAppReady]);

  const activePath = pathname === '/' ? pathname : pathname.replace(/\/+$/, '');

  const wordmark = (
    <Link
      href="/"
      className="shrink-0 text-[16px] font-semibold leading-none text-(--lsd-text-neutral) transition-colors hover:text-(--lsd-primary)"
    >
      <span>xav</span>
      <span className="text-accent">.</span>
      <span>dev</span>
    </Link>
  );

  const cta = (
    <Button variant="filled" size="md" asChild>
      <Link href="/contact">{tHeader('cta')}</Link>
    </Button>
  );

  if (isMobile) {
    return (
      <header
        className={`${HEADER_BASE} ${CHROME_TRANSITION} ${isScrolled ? CHROME_EDGE_SOLID : CHROME_EDGE_IDLE}`}
      >
        <div
          className={`${INNER_BASE} flex items-center gap-(--lsd-spacing-base) py-(--lsd-spacing-small)`}
        >
          <SidebarTrigger text={tHeader('menuTrigger')} />
          <div className="min-w-0 flex-1">
            <TerminalPrompt ref={headerPrompt} i18n={tTerminal} />
          </div>
          {cta}
        </div>
      </header>
    );
  }

  return (
    <>
      <header
        className={`${HEADER_BASE} min-h-[72px] ${CHROME_TRANSITION} ${isScrolled ? CHROME_BG : ''}`}
      >
        <div
          className={`${INNER_BASE} flex items-center gap-(--lsd-spacing-larger)`}
        >
          {wordmark}

          <nav
            aria-label={tHeader('primary')}
            className="flex flex-1 flex-wrap items-center justify-center gap-(--lsd-spacing-smaller)"
          >
            {Object.entries(Routes).map(([routeName, routePath]) => {
              const isActive = activePath === routePath;
              return (
                <Button
                  key={routeName}
                  variant="ghost"
                  size="sm"
                  asChild
                  className={`px-(--lsd-spacing-smaller) text-[17px] leading-5 font-normal transition-colors ${FOCUS_RING} ${
                    isActive
                      ? `font-medium ${ACTIVE_TEXT}`
                      : `${INACTIVE_TEXT} hover:text-(--lsd-text-neutral)`
                  }`}
                >
                  <Link href={routePath}>{tPages(routeName)}</Link>
                </Button>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center">
            <fieldset
              aria-label={tHeader('languageSelector')}
              className="m-0 flex items-center gap-(--lsd-spacing-smaller) border-0 p-0 text-sm"
            >
              {Object.keys(LangLabels).map((lang, index, arr) => {
                const isActive = lang === activeLang;
                return (
                  <Fragment key={lang}>
                    <Button
                      variant="ghost"
                      size="square-sm"
                      aria-pressed={isActive}
                      onClick={() => {
                        if (lang !== activeLang) {
                          router.replace(pathname, { locale: lang });
                        }
                      }}
                      className={`text-sm transition-colors ${FOCUS_RING} ${
                        isActive
                          ? ACTIVE_TEXT
                          : `${INACTIVE_TEXT} hover:text-(--lsd-text-neutral)`
                      }`}
                    >
                      {lang.toUpperCase()}
                    </Button>
                    {index < arr.length - 1 && (
                      <span aria-hidden className={INACTIVE_TEXT}>
                        /
                      </span>
                    )}
                  </Fragment>
                );
              })}
            </fieldset>
          </div>
        </div>
      </header>
      <div
        className={`w-full ${CHROME_TRANSITION} ${isScrolled ? CHROME_EDGE_SOLID : CHROME_EDGE_IDLE}`}
      >
        <div
          className={`${INNER_BASE} flex items-center gap-(--lsd-spacing-base) pb-(--lsd-spacing-small)`}
        >
          <div className="min-w-0 flex-1">
            <TerminalPrompt ref={headerPrompt} i18n={tTerminal} />
          </div>
          {cta}
        </div>
      </div>
    </>
  );
}
