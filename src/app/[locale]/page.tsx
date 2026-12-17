import { getTranslations } from 'next-intl/server';
import WelcomeOutput from '@/components/cmd-outputs/WelcomeOutput';
import StaticOutput from '@/components/StaticOutput';
import TerminalEmulator from '@/components/terminal/TerminalEmulator';
import { LINKEDIN_URL, SITE_URL } from '@/constants/site';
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
    sameAs: ['https://github.com/nipsysdev', LINKEDIN_URL],
  };
  // React does not escape text children of <script>, so a translated string
  // containing "</script>" would break out of the element; JSON string
  // escapes keep the payload inside while JSON.parse decodes them back.
  const personSchemaJson = JSON.stringify(personSchema)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  return (
    <>
      <script type="application/ld+json">{personSchemaJson}</script>
      <StaticOutput>
        <WelcomeOutput />
      </StaticOutput>
      <TerminalEmulator initialCommand={Command.Welcome} />
    </>
  );
}
