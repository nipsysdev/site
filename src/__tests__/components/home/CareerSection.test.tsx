import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CareerSection from '@/components/home/CareerSection';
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

const career = messages.HomePage.career;
const allProjects = Object.values(career.companies).flatMap((company) =>
  Object.values(company.projects),
);

describe('CareerSection', () => {
  it('renders the three companies with role and years', () => {
    render(<CareerSection />);

    for (const company of Object.values(career.companies)) {
      expect(
        screen.getByRole('heading', { level: 3, name: company.name }),
      ).toBeInTheDocument();
      expect(screen.getByText(company.role)).toBeInTheDocument();
      expect(screen.getByText(company.years)).toBeInTheDocument();
    }
  });

  it('renders the eight project teasers but no full description', () => {
    render(<CareerSection />);

    expect(allProjects).toHaveLength(8);
    for (const project of allProjects) {
      expect(screen.getByText(project.teaser)).toBeInTheDocument();
      expect(screen.queryByText(project.description)).not.toBeInTheDocument();
    }
    expect(screen.getAllByRole('button', { name: 'Read more' })).toHaveLength(
      8,
    );
  });

  it('opens a dialog with the project description and facts, and closes on Escape with focus back on the trigger', async () => {
    const project = career.companies.bell.projects.insights;

    render(<CareerSection />);

    const teaser = screen.getByText(project.teaser);
    const row = teaser.closest('li');
    expect(row).not.toBeNull();
    const trigger = within(row as HTMLElement).getByRole('button', {
      name: 'Read more',
    });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(project.teaser)).toBeInTheDocument();
    expect(within(dialog).getByText(project.description)).toBeInTheDocument();
    for (const fact of project.facts) {
      expect(within(dialog).getByText(fact)).toBeInTheDocument();
    }

    fireEvent.keyDown(dialog, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });
});
