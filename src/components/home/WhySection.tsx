'use client';

import { Typography } from '@nipsys/lsd';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import FadeIn from '@/components/home/FadeIn';

type WhyItem = { title: string; body: string };

const IMAGES: Record<number, { src: string; width: number; height: number }> = {
  0: { src: '/images/why/work-that-doesnt-stop.png', width: 847, height: 919 },
  1: {
    src: '/images/why/the-key-to-your-data-stays-yours-and-private.png',
    width: 847,
    height: 919,
  },
};

export default function WhySection() {
  const t = useTranslations('HomePage');
  const items = t.raw('why.items') as WhyItem[];

  return (
    <FadeIn
      as="section"
      className="flex w-full flex-col items-start gap-(--lsd-spacing-largest)"
    >
      <Typography as="h2" variant="h1" className="w-full text-center">
        {t('why.heading')}
      </Typography>

      <div className="grid w-full grid-cols-1 gap-(--lsd-spacing-larger) md:grid-cols-3">
        {items.map((item, index) => (
          <article
            key={item.title}
            className="flex flex-col gap-(--lsd-spacing-base)"
          >
            {IMAGES[index] && (
              <Image
                src={IMAGES[index].src}
                alt=""
                width={IMAGES[index].width}
                height={IMAGES[index].height}
                aria-hidden="true"
                className="h-auto w-full"
              />
            )}
            <Typography as="h3" variant="h3" className="font-proportional">
              {item.title}
            </Typography>
            <Typography
              as="p"
              variant="body1"
              className="font-proportional text-muted"
            >
              {item.body}
            </Typography>
          </article>
        ))}
      </div>
    </FadeIn>
  );
}
