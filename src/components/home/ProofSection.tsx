'use client';

import { Typography } from '@nipsys/lsd';
import { QuotesIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import FadeIn from '@/components/home/FadeIn';

const CARRILLO_LINK = 'https://www.linkedin.com/in/ferncarrillo/';
const PERALTA_LINK = 'https://www.linkedin.com/in/anne-laurice-peralta/';

type TestimonialProps = {
  link: string;
  base: string;
};

/**
 * One testimonial: quote icon, blockquote, and a figcaption attributing the
 * author (linked) with their role. The sr-only suffix tells screen readers
 * where the author link leads.
 */
function Testimonial({ link, base }: TestimonialProps) {
  const t = useTranslations('HomePage');

  return (
    <figure className="flex flex-col">
      <QuotesIcon
        weight="duotone"
        size={28}
        className="text-muted opacity-40"
        aria-hidden
      />
      <Typography
        as="blockquote"
        variant="h4"
        className="mt-(--lsd-spacing-small) font-proportional"
      >
        {t(`${base}.quote`)}
      </Typography>
      <Typography
        as="figcaption"
        variant="body2"
        className="mt-(--lsd-spacing-base)"
      >
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline text-link font-medium"
        >
          {t(`${base}.author`)}
          <span className="sr-only">
            {` — ${t('workWithMe.linkedinLabel')}`}
          </span>
        </a>
        <span className="text-muted">
          {' — '}
          {t(`${base}.role`)}
        </span>
      </Typography>
    </figure>
  );
}

export default function ProofSection() {
  const t = useTranslations('HomePage');

  return (
    <FadeIn
      as="section"
      className="max-w-(--lsd-content-width) flex flex-col gap-(--lsd-spacing-largest)"
    >
      <Typography as="h2" variant="h1">
        {t('workWithMe.heading')}
      </Typography>
      <Testimonial link={CARRILLO_LINK} base="workWithMe.testimonials.one" />
      <Testimonial link={PERALTA_LINK} base="workWithMe.testimonials.two" />
    </FadeIn>
  );
}
