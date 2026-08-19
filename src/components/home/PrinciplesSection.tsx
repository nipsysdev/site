'use client';

import { Button, Typography } from '@nipsys/lsd';
import { useTranslations } from 'next-intl';
import FadeIn from '@/components/home/FadeIn';
import { Link } from '@/i18n/intl';

type Principle = { title: string; description: string };

export default function PrinciplesSection() {
  const t = useTranslations('HomePage');
  const items = t.raw('principles.items') as Principle[];

  return (
    <FadeIn as="section" className="max-w-(--lsd-content-width)">
      <Typography as="h2" variant="h1">
        {t('principles.heading')}
      </Typography>

      <div className="mt-(--lsd-spacing-largest)">
        <ol className="m-0 flex list-none flex-col gap-(--lsd-spacing-larger) p-0">
          {items.map((item, index) => (
            <li key={item.title} className="flex gap-(--lsd-spacing-base)">
              <Typography
                as="span"
                variant="h4"
                aria-hidden
                className="shrink-0 text-muted font-proportional tabular-nums"
              >
                {String(index + 1).padStart(2, '0')}
              </Typography>
              <div className="flex flex-col gap-(--lsd-spacing-small)">
                <Typography as="h3" variant="h3" className="font-proportional">
                  {item.title}
                </Typography>
                <Typography
                  as="p"
                  variant="body1"
                  className="font-proportional text-muted"
                >
                  {item.description}
                </Typography>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-(--lsd-spacing-largest) text-right">
        <Button variant="outlined" asChild>
          <Link href="/whoami">{t('principles.cta')}</Link>
        </Button>
      </div>
    </FadeIn>
  );
}
