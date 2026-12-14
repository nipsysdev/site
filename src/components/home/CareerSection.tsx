'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Typography,
} from '@nipsys/lsd';
import { useTranslations } from 'next-intl';
import { useIsStatic } from '@/components/StaticOutput';
import FadeIn from './FadeIn';

export type CareerProject = {
  name: string;
  period: string;
  teaser: string;
  description: string;
  tech: string;
  facts: string[];
};

export type CareerCompany = {
  name: string;
  role: string;
  years: string;
  projects: Record<string, CareerProject>;
};

export default function CareerSection() {
  const t = useTranslations('HomePage');
  const isStatic = useIsStatic();
  const companies = t.raw('career.companies') as Record<string, CareerCompany>;

  // The crawler copy gets its career texts from CareerFullText instead.
  if (isStatic) return null;

  return (
    <FadeIn
      as="section"
      className="flex w-full flex-col items-start gap-(--lsd-spacing-largest)"
    >
      <Typography as="h2" variant="h1" className="w-full text-center">
        {t('career.heading')}
      </Typography>

      <Typography
        as="p"
        variant="body1"
        className="font-proportional text-muted"
      >
        {t('career.lede')}
      </Typography>

      {Object.entries(companies).map(([companyId, company]) => (
        <div
          key={companyId}
          className="flex w-full flex-col gap-(--lsd-spacing-base)"
        >
          <div className="flex flex-wrap items-baseline gap-x-(--lsd-spacing-base) gap-y-(--lsd-spacing-smallest)">
            <Typography as="h3" variant="h3" className="font-proportional">
              {company.name}
            </Typography>
            <Typography
              as="p"
              variant="subtitle4"
              className="font-proportional text-muted"
            >
              {company.role}
            </Typography>
            <Typography
              as="p"
              variant="subtitle4"
              className="font-proportional text-muted tabular-nums"
            >
              {company.years}
            </Typography>
          </div>

          <ul className="m-0 flex list-none flex-col gap-(--lsd-spacing-base) p-0">
            {Object.entries(company.projects).map(([projectId, project]) => (
              <li
                key={projectId}
                data-prevent-terminal-focus
                className="flex flex-col gap-(--lsd-spacing-smallest) sm:flex-row sm:items-center sm:justify-between sm:gap-(--lsd-spacing-base)"
              >
                <div className="flex flex-col gap-(--lsd-spacing-smallest)">
                  <Typography
                    as="h4"
                    variant="h4"
                    className="font-proportional"
                  >
                    {project.name}
                  </Typography>
                  <Typography
                    as="p"
                    variant="body2"
                    className="font-proportional text-muted"
                  >
                    {project.teaser}
                  </Typography>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outlined"
                      size="sm"
                      data-prevent-terminal-focus
                      className="shrink-0"
                    >
                      {t('career.readMore')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    {/* Plain overflow container: an lsd ScrollArea here would
                      expose data-radix-scroll-area-viewport and TopNav's
                      document-level scroll listener would treat the dialog's
                      scrolling as page scrolling. */}
                    <div className="flex max-h-[85dvh] flex-col gap-(--lsd-spacing-base) overflow-y-auto">
                      <DialogTitle className="font-proportional">
                        {project.name}
                      </DialogTitle>
                      <DialogDescription className="font-proportional">
                        {project.teaser}
                      </DialogDescription>
                      <table className="w-full">
                        <tbody className="divide-y divide-(--lsd-border)">
                          {[project.period, ...project.facts].map(
                            (fact, factIndex) => (
                              // biome-ignore lint/suspicious/noArrayIndexKey: equal strings in the list would collide as text keys
                              <tr key={factIndex}>
                                <td className="py-(--lsd-spacing-smaller)">
                                  <Typography
                                    as="p"
                                    variant="body2"
                                    className="font-proportional"
                                  >
                                    {fact}
                                  </Typography>
                                </td>
                              </tr>
                            ),
                          )}
                        </tbody>
                      </table>
                      <Typography
                        as="p"
                        variant="body1"
                        color="secondary"
                        className="font-proportional"
                      >
                        {project.description}
                      </Typography>
                      <Typography
                        as="p"
                        variant="body2"
                        className="font-proportional text-muted"
                      >
                        {project.tech}
                      </Typography>
                    </div>
                  </DialogContent>
                </Dialog>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </FadeIn>
  );
}
