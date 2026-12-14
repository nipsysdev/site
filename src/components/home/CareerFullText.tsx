'use client';

import { useTranslations } from 'next-intl';
import type { CareerCompany } from './CareerSection';

/**
 * Always-mounted plain block carrying the career texts for crawlers. Radix
 * only mounts a dialog's content while it is open, so the interactive
 * section exposes teasers only; this block (rendered inside StaticOutput)
 * puts every period, description and fact in the page's DOM without any
 * controls.
 */
export default function CareerFullText() {
  const t = useTranslations('HomePage');
  const companies = t.raw('career.companies') as Record<string, CareerCompany>;

  return (
    <div>
      {Object.entries(companies).map(([companyId, company]) => (
        <div key={companyId}>
          <h3>{company.name}</h3>
          <p>{company.role}</p>
          <p>{company.years}</p>
          {Object.entries(company.projects).map(([projectId, project]) => (
            <div key={projectId}>
              <h4>{project.name}</h4>
              <p>{project.period}</p>
              <p>{project.teaser}</p>
              <p>{project.description}</p>
              <p>{project.tech}</p>
              {project.facts.map((fact, factIndex) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: equal strings in the list would collide as text keys
                <p key={factIndex}>{fact}</p>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
