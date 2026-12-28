'use client';

import type { ComponentProps } from 'react';
import { Link } from '@/i18n/intl';

const WORDMARK_CLASS =
  'font-semibold leading-none text-(--lsd-text-neutral) transition-colors hover:text-(--lsd-primary)';

export default function Wordmark({
  className,
  onClick,
}: Pick<ComponentProps<typeof Link>, 'className' | 'onClick'>) {
  return (
    <Link
      href="/"
      className={[WORDMARK_CLASS, className].filter(Boolean).join(' ')}
      onClick={onClick}
    >
      <span>xav</span>
      <span className="text-accent">.</span>
      <span>dev</span>
    </Link>
  );
}
