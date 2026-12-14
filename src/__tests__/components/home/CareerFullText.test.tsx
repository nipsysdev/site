import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CareerFullText from '@/components/home/CareerFullText';
import messages from '@/i18n/messages/en.json';

vi.mock('next-intl', async () => await import('@/__tests__/helpers/next-intl'));

const career = messages.HomePage.career;
const companies = Object.values(career.companies);
const allProjects = Object.values(career.companies).flatMap((company) =>
  Object.values(company.projects),
);
// Project periods repeat the company years text, so years and periods match
// more than one element; compute the exact number of occurrences per string.
const textOccurrences = (text: string) =>
  companies.filter((company) => company.years === text).length +
  allProjects.filter((project) => project.period === text).length;

describe('CareerFullText', () => {
  it('contains every company header and all eight projects in full without any button', () => {
    render(<CareerFullText />);

    for (const company of companies) {
      expect(screen.getByText(company.name)).toBeInTheDocument();
      expect(screen.getByText(company.role)).toBeInTheDocument();
      expect(screen.getAllByText(company.years)).toHaveLength(
        textOccurrences(company.years),
      );
    }
    expect(allProjects).toHaveLength(8);
    for (const project of allProjects) {
      expect(screen.getAllByText(project.period)).toHaveLength(
        textOccurrences(project.period),
      );
      expect(screen.getByText(project.teaser)).toBeInTheDocument();
      expect(screen.getByText(project.description)).toBeInTheDocument();
      expect(screen.getByText(project.tech)).toBeInTheDocument();
      for (const fact of project.facts) {
        expect(screen.getByText(fact)).toBeInTheDocument();
      }
    }
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
