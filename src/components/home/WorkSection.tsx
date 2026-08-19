'use client';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Typography,
} from '@nipsys/lsd';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import FadeIn from './FadeIn';

/** Badge ships hover:underline + cursor-pointer baked in; neutralize for a
 *  non-interactive status chip. */
const STATUS_BADGE_CLASS =
  'cursor-default hover:no-underline focus:no-underline';

export default function WorkSection() {
  const t = useTranslations('HomePage');

  return (
    <FadeIn
      as="section"
      className="flex w-full flex-col items-start gap-(--lsd-spacing-largest)"
    >
      <Typography as="h2" variant="h1" className="w-full text-center">
        {t('projects.heading')}
      </Typography>

      <div className="grid w-full grid-cols-1 gap-(--lsd-spacing-largest) sm:grid-cols-2">
        {/* AnyMatter — primary / featured */}
        <Card data-prevent-terminal-focus className="h-full">
          <CardHeader>
            <div className="flex w-full items-center justify-between gap-(--lsd-spacing-base)">
              <div className="flex items-start gap-(--lsd-spacing-base)">
                <Image
                  src="/projects/anymatter.svg"
                  alt={t('projects.anymatter.name')}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0"
                />
                <div className="flex flex-col gap-(--lsd-spacing-smallest) my-auto">
                  <CardTitle>{t('projects.anymatter.name')}</CardTitle>
                  <Typography
                    as="p"
                    variant="subtitle4"
                    className="font-proportional text-muted"
                  >
                    {t('projects.anymatter.tagline')}
                  </Typography>
                </div>
              </div>
              <Badge
                variant="outlined"
                size="sm"
                className={STATUS_BADGE_CLASS}
              >
                {t('projects.anymatter.status')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-(--lsd-spacing-small)">
            <Typography
              as="p"
              variant="body1"
              color="secondary"
              className="font-proportional"
            >
              {t('projects.anymatter.pitch')}
            </Typography>
          </CardContent>
          <CardFooter>
            <Button
              variant="outlined"
              size="sm"
              asChild
              className="gap-(--lsd-spacing-smaller)"
            >
              <a
                href="https://anymatter.ai"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('projects.anymatter.cta')}
                <ArrowUpRightIcon weight="duotone" size={16} aria-hidden />
              </a>
            </Button>
          </CardFooter>
        </Card>

        {/* AnyMaps — secondary */}
        <Card data-prevent-terminal-focus className="h-full">
          <CardHeader>
            <div className="flex w-full items-center justify-between gap-(--lsd-spacing-base)">
              <div className="flex items-start gap-(--lsd-spacing-base)">
                <Image
                  src="/projects/anymaps.svg"
                  alt={t('projects.anymaps.name')}
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0"
                />
                <div className="flex flex-col gap-(--lsd-spacing-smallest) my-auto">
                  <CardTitle>{t('projects.anymaps.name')}</CardTitle>
                  <Typography
                    as="p"
                    variant="subtitle4"
                    className="font-proportional text-muted"
                  >
                    {t('projects.anymaps.tagline')}
                  </Typography>
                </div>
              </div>
              <Badge
                variant="outlined"
                size="sm"
                className={STATUS_BADGE_CLASS}
              >
                {t('projects.anymaps.status')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-(--lsd-spacing-small)">
            <Typography
              as="p"
              variant="body2"
              color="secondary"
              className="font-proportional"
            >
              {t('projects.anymaps.pitch')}
            </Typography>
          </CardContent>
          <CardFooter>
            <Button
              variant="outlined"
              size="sm"
              asChild
              className="gap-(--lsd-spacing-smaller)"
            >
              <a
                href="https://github.com/AnyMaps"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('projects.anymaps.cta')}
                <ArrowUpRightIcon weight="duotone" size={16} aria-hidden />
              </a>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </FadeIn>
  );
}
