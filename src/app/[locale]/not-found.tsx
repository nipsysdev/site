import { Typography } from '@nipsys/lsd';
import { getTranslations } from 'next-intl/server';
import { Routes } from '@/constants/routes';
import { Link } from '@/i18n/intl';

export default async function NotFoundPage() {
  const t = await getTranslations('NotFound');

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-(--lsd-spacing-base) p-(--lsd-spacing-base) text-center">
      <Typography variant="h1">{t('heading')}</Typography>
      <Typography variant="body1" className="text-muted">
        {t('message')}
      </Typography>
      <Link href={Routes.welcome} className="text-link">
        {t('backToHome')}
      </Link>
    </div>
  );
}
