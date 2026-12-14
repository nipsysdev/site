import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TechStackSection from '@/components/home/TechStackSection';
import { TECH_ICON_NAMES } from '@/components/home/tech-icons';
import messages from '@/i18n/messages/en.json';

vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/i18n/messages/en.json');

  const resolve = (path: string): unknown =>
    path
      .split('.')
      .reduce<unknown>(
        (node, part) =>
          node && typeof node === 'object'
            ? (node as Record<string, unknown>)[part]
            : undefined,
        messages,
      );

  const useTranslations = (namespace?: string) => {
    const lookup = (key: string) =>
      resolve(namespace ? `${namespace}.${key}` : key);
    const t = (key: string) => {
      const value = lookup(key);
      return typeof value === 'string' ? value : key;
    };
    t.raw = (key: string) => lookup(key);
    return t;
  };

  return { useTranslations };
});

const items = messages.HomePage.techStack.items;

// IntersectionObserver stub that reports the section as intersecting on
// observe(), so the auto-advance rotation is active (setup.ts's stub never
// fires its callback).
class IntersectingObserver {
  private callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  observe = vi.fn(() => {
    this.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  });
  disconnect = vi.fn();
  unobserve = vi.fn();
  takeRecords = vi.fn(() => []);
  root = null;
  rootMargin = '';
  thresholds = [];
}

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('TechStackSection', () => {
  it('renders fifteen tabs with unique accessible names', () => {
    vi.stubGlobal('IntersectionObserver', IntersectingObserver);
    render(<TechStackSection />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(15);
    const names = tabs.map((tab) => tab.getAttribute('aria-label'));
    expect(new Set(names).size).toBe(15);
    for (const name of TECH_ICON_NAMES) {
      expect(names).toContain(items[name].label);
    }
  });

  it('shows the selected entry label and what line in the panel', () => {
    vi.stubGlobal('IntersectionObserver', IntersectingObserver);
    render(<TechStackSection />);

    const first = items.typescript;
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('tab', { selected: true, name: first.label }),
    ).toBeInTheDocument();

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute(
      'aria-labelledby',
      'techstack-tab-typescript',
    );
    expect(panel).toHaveTextContent(first.label);
    expect(panel).toHaveTextContent(first.what);
    expect(panel).not.toHaveTextContent(items.ipfs.what);
  });

  it('moves the selection and focus to the next tab on ArrowRight', () => {
    vi.stubGlobal('IntersectionObserver', IntersectingObserver);
    render(<TechStackSection />);

    const vueTab = screen.getByRole('tab', { name: items.vue.label });
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });

    expect(vueTab).toHaveAttribute('aria-selected', 'true');
    expect(vueTab).toHaveFocus();

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveTextContent(items.vue.what);
  });

  it('moves to the first tab on Home and the last tab on End', () => {
    vi.stubGlobal('IntersectionObserver', IntersectingObserver);
    render(<TechStackSection />);

    const tablist = screen.getByRole('tablist');
    const firstTab = screen.getByRole('tab', {
      name: items.typescript.label,
    });
    const lastTab = screen.getByRole('tab', { name: items.ipfs.label });

    fireEvent.keyDown(tablist, { key: 'End' });
    expect(lastTab).toHaveAttribute('aria-selected', 'true');
    expect(lastTab).toHaveFocus();

    fireEvent.keyDown(tablist, { key: 'Home' });
    expect(firstTab).toHaveAttribute('aria-selected', 'true');
    expect(firstTab).toHaveFocus();
  });

  it('auto-advances every 4 s and completes a full cycle in 60 s', () => {
    vi.stubGlobal('IntersectionObserver', IntersectingObserver);
    vi.useFakeTimers();
    render(<TechStackSection />);

    const selectedLabel = () =>
      screen.getByRole('tab', { selected: true }).getAttribute('aria-label');

    expect(selectedLabel()).toBe(items.typescript.label);

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(selectedLabel()).toBe(items.vue.label);

    // Thirteen more steps land on the last tab, one more wraps to the start.
    act(() => {
      vi.advanceTimersByTime(13 * 4000);
    });
    expect(selectedLabel()).toBe(items.ipfs.label);

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(selectedLabel()).toBe(items.typescript.label);
  });
});
