import { getTranslations } from 'next-intl/server';
import WelcomeOutput from '@/components/cmd-outputs/WelcomeOutput';
import StaticOutput from '@/components/StaticOutput';
import TerminalEmulator from '@/components/terminal/TerminalEmulator';
import { SITE_URL } from '@/constants/site';
import { Command } from '@/types/terminal';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const tMeta = await getTranslations({ locale, namespace: 'Metadata' });
  const tHome = await getTranslations({ locale, namespace: 'HomePage' });
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: tMeta('name'),
    jobTitle: tHome('hero.subtitle'),
    url: SITE_URL,
    sameAs: [
      'https://github.com/nipsysdev',
      'https://www.linkedin.com/in/xaviersaliniere',
    ],
  };

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(personSchema)}</script>
      <StaticOutput>
        <WelcomeOutput />
      </StaticOutput>
      <TerminalEmulator initialCommand={Command.Welcome} />
    </>
  );
}
