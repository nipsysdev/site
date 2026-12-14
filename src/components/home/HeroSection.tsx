'use client';

import { Typography } from '@nipsys/lsd';
import { useTranslations } from 'next-intl';
import FadeIn from './FadeIn';

export default function HeroSection() {
  const t = useTranslations('HomePage');

  return (
    <FadeIn
      as="section"
      className="flex items-center h-[50vh] max-w-(--lsd-content-width)"
    >
      <div className="my-auto flex flex-col gap-(--lsd-spacing-base)">
        <div className="flex flex-col justify-center items-start gap-(--lsd-spacing-smallest)">
          <Typography
            as="p"
            variant="display4"
            className="display-leading-none"
          >
            {t('hero.greeting')}
          </Typography>
          <Typography as="h1" variant="display1" className="font-proportional">
            {t('hero.name')}
          </Typography>
        </div>
        <div>
          <Typography as="p" variant="h4" className="font-proportional">
            {t('hero.subtitle')}
          </Typography>
        </div>
      </div>
    </FadeIn>
  );
}
