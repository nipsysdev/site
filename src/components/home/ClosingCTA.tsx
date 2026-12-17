'use client';

import { Typography } from '@nipsys/lsd';
import { useTranslations } from 'next-intl';
import Button from '@/components/Button';
import FadeIn from '@/components/home/FadeIn';
import { Link } from '@/i18n/intl';

export default function ClosingCTA() {
  const t = useTranslations('HomePage');

  return (
    <FadeIn
      as="section"
      className="flex w-full flex-col items-center gap-(--lsd-spacing-largest) text-center"
    >
      <Typography as="h2" variant="h1" className="w-full">
        {t('closing.line')}
      </Typography>
      <Typography
        as="p"
        variant="body1"
        className="max-w-(--lsd-content-width) font-proportional text-muted"
      >
        {t('closing.body')}
      </Typography>
      <Button variant="outlined" asChild>
        <Link href="/contact">{t('closing.cta')}</Link>
      </Button>
    </FadeIn>
  );
}
