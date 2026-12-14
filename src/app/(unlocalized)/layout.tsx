import { getTranslations } from 'next-intl/server';
import HtmlShell from '@/app/html-shell';
import { routing } from '@/i18n/intl';

export { viewport } from '@/app/head-tags';

export async function generateMetadata() {
  const tMeta = await getTranslations({
    locale: routing.defaultLocale,
    namespace: 'Metadata',
  });

  return {
    title: tMeta('title'),
    description: tMeta('description'),
  };
}

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Unlocalized routes (root redirect, 404) have no locale segment to read,
  // so the document language is the default locale.
  return <HtmlShell lang={routing.defaultLocale}>{children}</HtmlShell>;
}
