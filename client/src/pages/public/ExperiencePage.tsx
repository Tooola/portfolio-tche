import { useQuery } from '@tanstack/react-query';
import { Briefcase, MapPin, Calendar, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useLanguage } from '../../context/LanguageContext';
import { localizeExperience } from '../../utils/i18nContent';

export function ExperiencePage() {
  const { lang, t } = useLanguage();
  useDocumentMeta({
    title:
      lang === 'en'
        ? 'Work Experience — FAYOMI Jésutola Ezéchias'
        : 'Expériences professionnelles — FAYOMI Jésutola Ezéchias',
    description:
      lang === 'en'
        ? 'Engineering roles, professional engagements, and web development teaching.'
        : 'Missions techniques, expériences professionnelles et engagement pédagogique en développement web.',
  });

  const { data: rawItems, isLoading } = useQuery({
    queryKey: ['public-experiences'],
    queryFn: publicApi.getExperiences,
  });
  const items = rawItems?.map((e) => localizeExperience(e, lang));

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
          {t('exp.eyebrow')}
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          {t('exp.title')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-secondary-theme">
          {t('exp.subtitle')}
        </p>
      </div>

      <div className="mt-12 max-w-4xl">
        {isLoading ? (
          <div className="space-y-5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-52 rounded-2xl" />
            ))}
          </div>
        ) : !items || items.length === 0 ? (
          <EmptyState
            title="Aucune expérience publiée"
            description="Les expériences professionnelles apparaîtront ici dès leur publication depuis le CMS."
          />
        ) : (
          <div className="relative ml-3 space-y-6 border-l border-theme pl-7 sm:ml-4 sm:space-y-7 sm:pl-9">
            {items.map((exp) => (
              <article
                key={exp._id}
                className="surface-card relative rounded-2xl p-5 transition hover:border-electric/35 sm:p-8"
              >
                <span className="absolute -left-[2.65rem] top-6 flex h-7 w-7 items-center justify-center rounded-full border border-theme bg-[var(--bg-primary)] text-electric dark:text-cyanaccent sm:-left-[3.15rem] sm:top-8">
                  <Briefcase className="h-3.5 w-3.5" />
                </span>

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full border border-theme bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-electric dark:text-cyanaccent">
                      {exp.type}
                    </span>
                    <h2 className="mt-2.5 font-display text-xl font-bold sm:text-2xl">
                      {exp.organization}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-secondary-theme">{exp.role}</p>
                  </div>

                  <div className="flex flex-col items-start gap-1 text-xs text-muted sm:items-end">
                    {exp.period ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {exp.period}
                      </span>
                    ) : exp.periodNote ? (
                      <span className="italic">{exp.periodNote}</span>
                    ) : null}
                    {exp.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {exp.location}
                      </span>
                    )}
                  </div>
                </div>

                {exp.description && (
                  <p className="mt-4 text-sm leading-relaxed text-secondary-theme sm:text-base">
                    {exp.description}
                  </p>
                )}

                {exp.responsibilities.length > 0 && (
                  <div className="mt-5">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                      {t('exp.responsibilities')}
                    </h3>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {exp.responsibilities.map((resp, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-sm text-secondary-theme"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric dark:text-cyanaccent" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exp.contributions.length > 0 && (
                  <div className="mt-5 border-t border-theme pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                      {t('exp.contributions')}
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-secondary-theme">
                      {exp.contributions.map((c, idx) => (
                        <li key={idx}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {exp.technologies.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {exp.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-theme bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-medium text-secondary-theme"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
