import { useQuery } from '@tanstack/react-query';
import { GraduationCap, Award, ExternalLink, Info } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { EDUCATION_CATEGORY_LABELS } from '../../utils/helpers';

export function EducationPage() {
  useDocumentMeta({
    title: 'Formation académique — FAYOMI Jésutola Ezéchias',
    description: 'Parcours académique, formations complémentaires et certifications vérifiées.',
  });

  const { data: items, isLoading } = useQuery({
    queryKey: ['public-education'],
    queryFn: publicApi.getEducation,
  });

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
          Parcours académique
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          Formation & certifications
        </h1>
        <p className="mt-4 text-base leading-relaxed text-secondary-theme">
          Seules les formations réelles sont présentées ici. Les formations complémentaires,
          certifications, attestations et séminaires sont ajoutés directement depuis le CMS.
        </p>
      </div>

      <div className="mt-12 max-w-4xl">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
          </div>
        ) : !items || items.length === 0 ? (
          <EmptyState
            title="Aucune formation publiée"
            description="Les formations académiques et certifications apparaîtront ici dès leur publication depuis le CMS."
          />
        ) : (
          <div className="relative ml-3 space-y-6 border-l border-theme pl-7 sm:ml-4 sm:pl-9">
            {items.map((item) => {
              const Icon = item.category === 'diploma' ? GraduationCap : Award;
              return (
                <article
                  key={item._id}
                  className="surface-card relative rounded-2xl p-5 transition hover:border-electric/35 sm:p-7"
                >
                  <span className="absolute -left-[2.65rem] top-6 flex h-7 w-7 items-center justify-center rounded-full border border-theme bg-[var(--bg-primary)] text-electric dark:text-cyanaccent sm:-left-[3.15rem] sm:top-7">
                    <Icon className="h-3.5 w-3.5" />
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-theme bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-electric dark:text-cyanaccent">
                      {EDUCATION_CATEGORY_LABELS[item.category]}
                    </span>
                    {item.period && (
                      <span className="text-xs font-medium text-muted">{item.period}</span>
                    )}
                  </div>

                  <h2 className="mt-3 font-display text-xl font-bold">{item.title}</h2>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-secondary-theme">
                    {item.institution && <span className="font-medium">{item.institution}</span>}
                    {item.status && (
                      <span className="rounded-md border border-theme px-2 py-0.5 text-xs text-muted">
                        {item.status}
                      </span>
                    )}
                  </div>

                  {item.description && (
                    <p className="mt-3 text-sm leading-relaxed text-secondary-theme">
                      {item.description}
                    </p>
                  )}

                  {item.isEditableNotice && (
                    <p className="mt-4 inline-flex items-start gap-2 rounded-xl border border-theme bg-slate-500/[0.06] px-3 py-2 text-xs text-muted">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric dark:text-cyanaccent" />
                      {item.isEditableNotice}
                    </p>
                  )}

                  {item.credentialUrl && (
                    <div className="mt-4">
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric hover:underline dark:text-cyanaccent"
                      >
                        Voir le justificatif
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
