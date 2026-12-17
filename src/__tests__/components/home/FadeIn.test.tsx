import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FadeIn from '@/components/home/FadeIn';
import StaticOutput from '@/components/StaticOutput';

describe('FadeIn', () => {
  it('wraps the content in a fade-in reveal outside the crawler copy', () => {
    render(
      <FadeIn as="section" className="layout-classes">
        <p>Section content</p>
      </FadeIn>,
    );

    const section = screen.getByText('Section content').parentElement;
    expect(section).toHaveClass('fade-in', 'layout-classes');
  });

  it('renders the content plainly inside StaticOutput, with no reveal classes', () => {
    render(
      <StaticOutput>
        <FadeIn as="section" className="layout-classes">
          <p>Section content</p>
        </FadeIn>
      </StaticOutput>,
    );

    const section = screen.getByText('Section content').parentElement;
    expect(section).toHaveClass('layout-classes');
    expect(section).not.toHaveClass('fade-in');
    expect(section).not.toHaveClass('is-visible');
  });
});
