'use client';

import { Typography } from '@nipsys/lsd';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Fragment, type JSX } from 'react';
import Button from '@/components/Button';
import { useServedIpfsCid } from '@/hooks/useServedIpfsCid';

const IPNS_NAME = process.env.IPNS_NAME;
const REPO_URL = 'https://github.com/nipsysdev/site';

interface NamedGateway {
  label: string;
  url: string;
}

export default function BuildInfoOutput() {
  const t = useTranslations('BuildInfo');
  const buildTimestamp = process.env.BUILD_TIMESTAMP;
  const buildCommit = process.env.BUILD_COMMIT;
  const { cid, isResolving } = useServedIpfsCid();

  const namedGateways: NamedGateway[] = [
    {
      label: 'gwei.site',
      url: 'https://xav.gwei.site',
    },
    {
      label: 'gwei.domains',
      url: 'https://xav.gwei.domains',
    },
    {
      label: 'eth.limo',
      url: 'https://nipsys.eth.limo',
    },
  ];

  const cell = (title: string, content?: JSX.Element | string) => (
    <div className="flex flex-col gap-y-(--lsd-spacing-smallest)">
      <Typography variant="body3" color="secondary">
        {title}
      </Typography>
      {content && <Typography variant="body2">{content}</Typography>}
    </div>
  );

  return (
    <div
      className="flex flex-col gap-(--lsd-spacing-small) py-(--lsd-spacing-small)"
      data-prevent-terminal-focus
    >
      <div className="grid grid-cols-2 gap-x-(--lsd-spacing-small) gap-y-(--lsd-spacing-small) w-fit">
        {cell(
          t('buildTimeLabel'),
          buildTimestamp
            ? new Date(buildTimestamp).toLocaleString()
            : t('unknown'),
        )}
        {cell(
          t('commitLabel'),
          buildCommit && buildCommit !== 'unknown' ? (
            <Button
              variant="link"
              className="font-bold p-0! h-fit! text-sm!"
              asChild
            >
              <Link href={`${REPO_URL}/commit/${buildCommit}`} target="_blank">
                {buildCommit}
              </Link>
            </Button>
          ) : (
            t('unknown')
          ),
        )}
        <div className="col-span-2">
          {cell(
            t('ipfsCid'),
            isResolving ? t('cidResolving') : (cid ?? t('cidUnavailable')),
          )}
        </div>
        {IPNS_NAME && (
          <div className="col-span-2">{cell(t('ipnsName'), IPNS_NAME)}</div>
        )}

        <div className="col-span-2">{cell(t('gateways'))}</div>

        {namedGateways.map((g) => (
          <Fragment key={g.label}>
            {cell(g.label)}
            <Button
              variant="link"
              className="font-bold p-0! h-fit! text-sm! w-fit!"
              asChild
            >
              <Link href={g.url} target="_blank">
                {g.url.replace('https://', '')}
              </Link>
            </Button>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
