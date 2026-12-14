import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CareerFullText from '@/components/home/CareerFullText';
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

describe('CareerFullText', () => {
  it('contains every company header and all eight descriptions without any button', () => {
    render(<CareerFullText />);

    for (const company of Object.values(career.companies)) {
      expect(screen.getByText(company.name)).toBeInTheDocument();
      expect(screen.getByText(company.role)).toBeInTheDocument();
      expect(screen.getByText(company.years)).toBeInTheDocument();
    }
    expect(allProjects).toHaveLength(8);
    for (const project of allProjects) {
      expect(screen.getByText(project.teaser)).toBeInTheDocument();
      expect(screen.getByText(project.description)).toBeInTheDocument();
      expect(screen.getByText(project.tech)).toBeInTheDocument();
    }
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
