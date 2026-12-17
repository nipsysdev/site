'use client';

import { Typography } from '@nipsys/lsd';
import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Footer');

  return (
    <footer className="border-t border-(--lsd-border)/30 py-(--lsd-spacing-small) bg-(--lsd-foreground)/30">
      <div className="mx-auto flex w-full max-w-(--lsd-shell-width) flex-col items-center gap-(--lsd-spacing-small) px-(--lsd-spacing-base) text-center">
        <Typography as="p" variant="label1" className="text-muted">
          <a
            href="https://xav.dev"
            target="_blank"
            rel="noreferrer"
            className="link-underline"
          >
            xav.dev
          </a>
          {' · '}
          <a
            href="https://xav.gwei.site"
            target="_blank"
            rel="noreferrer"
            className="link-underline"
          >
            xav.gwei.site
          </a>
          {' · '}
          <a
            href="https://xav.gwei.domains"
            target="_blank"
            rel="noreferrer"
            className="link-underline"
          >
            xav.gwei.domains
          </a>
          {' · '}
          <a
            href="https://nipsys.eth.limo"
            target="_blank"
            rel="noreferrer"
            className="link-underline"
          >
            nipsys.eth.limo
          </a>
        </Typography>
        <Typography as="p" variant="label2" className="text-muted">
          <a
            href="https://github.com/nipsysdev/site"
            target="_blank"
            rel="noreferrer"
            className="link-underline"
          >
            {t('source')}
          </a>
          {' · '}
          <span>Copyright © 2026 Xavier Saliniere</span>
        </Typography>
      </div>
    </footer>
  );
}
