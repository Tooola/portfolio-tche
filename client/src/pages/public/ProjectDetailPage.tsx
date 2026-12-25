import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  AlertTriangle,
  Info,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
} from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { StatusBadge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { RichTextView } from '../../components/ui/RichText';
import { ProjectCard, ProjectVisualFallback } from '../../components/projects/ProjectCard';
import { OpenAIArchitectureDiagram } from '../../components/projects/OpenAIArchitectureDiagram';
import { ProjectGallery } from '../../components/projects/ProjectGallery';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useLanguage, type TranslationKey } from '../../context/LanguageContext';
import { localizeProject } from '../../utils/i18nContent';
import { CATEGORY_LABELS, resolveMediaUrl } from '../../utils/helpers';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const { lang, t } = useLanguage();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-project', slug],
    queryFn: () => publicApi.getProjectBySlug(slug),
    enabled: Boolean(slug),
  });

  const project = data?.project ? localizeProject(data.project, lang) : undefined;
  const related = (data?.related ?? []).map((p) => localizeProject(p, lang));

  useDocumentMeta({
    title: project ? `${project.title} — Portfolio FAYOMI` : 'Projet — Portfolio FAYOMI',
    description: project?.shortDescription,
    ogImage: project?.coverImage?.url ? resolveMediaUrl(project.coverImage.url) : undefined,
  });

  if (isLoading) {
    return (
      <div className="container-page py-16 space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-14 w-2/3" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Projet introuvable</h1>
        <p className="mt-3 text-muted">
          Ce projet n’existe pas ou n’est pas actuellement publié.
        </p>
        <Link
          to="/projets"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux projets
        </Link>
      </div>
    );
  }

  const coverUrl = resolveMediaUrl(project.coverImage?.url);

  return (
    <article className="container-page py-12 sm:py-16">
      <Link
        to="/projets"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-electric dark:hover:text-cyanaccent"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('projects.back')}
      </Link>

      {/* HEADER */}
      <header className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-theme bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-electric dark:text-cyanaccent">
              {lang === 'en'
                ? t(`cat.${project.category}` as TranslationKey)
                : CATEGORY_LABELS[project.category]}
            </span>
            <StatusBadge status={project.status} customLabel={project.statusLabel} />
            {project.isCaseStudy && (
              <span className="rounded-full border border-cyanaccent/30 bg-cyanaccent/10 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-cyanaccent">
                {t('projects.caseStudyBadge')}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-secondary-theme sm:text-lg">
            {project.shortDescription}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition hover:from-[#1D4ED8] hover:to-[#0284C7] sm:w-auto"
            >
              Voir la démo
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-theme bg-[var(--bg-secondary)] px-5 py-2.5 text-sm font-semibold transition hover:border-electric/50 hover:text-electric dark:hover:text-cyanaccent sm:w-auto"
            >
              <Github className="h-4 w-4" />
              Dépôt GitHub
            </a>
          )}
          {!project.demoUrl && !project.githubUrl && (
            <span className="rounded-xl border border-dashed border-theme px-4 py-2.5 text-xs text-muted">
              {t('projects.noExternalLinks')}
            </span>
          )}
        </div>
      </header>

      {/* MANDATORY DISCLAIMER / NOTE */}
      {(project.disclaimer || project.note) && (
        <div className="mt-8 space-y-3">
          {project.disclaimer && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="leading-relaxed">{project.disclaimer}</p>
            </div>
          )}
          {project.note && (
            <div className="flex items-start gap-3 rounded-2xl border border-theme bg-blue-500/[0.06] p-4 text-sm text-secondary-theme">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-electric dark:text-cyanaccent" />
              <p className="leading-relaxed">{project.note}</p>
            </div>
          )}
        </div>
      )}

      {/* COVER MEDIA */}
      <div className="surface-card mt-8 overflow-hidden rounded-3xl p-2 sm:p-3">
        <div className="aspect-[16/9] max-h-[540px] w-full overflow-hidden rounded-2xl border border-theme">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={project.coverImage?.alt || project.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProjectVisualFallback project={project} />
          )}
        </div>
      </div>

      {/* METADATA STRIP */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {t('projects.status')}
          </p>
          <div className="mt-2">
            <StatusBadge status={project.status} customLabel={project.statusLabel} />
          </div>
        </div>
        <div className="surface-card rounded-2xl p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {t('projects.participation')}
          </p>
          <p className="mt-2 text-sm font-semibold">{project.participationType}</p>
        </div>
        <div className="surface-card rounded-2xl p-5 sm:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {t('projects.role')}
          </p>
          <p className="mt-2 text-sm font-semibold">
            {project.role || t('projects.roleUnspecified')}
          </p>
        </div>
      </div>

      {/* BODY */}
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-10">
          {project.fullDescription && (
            <section>
              <h2 className="font-display text-2xl font-bold">{t('projects.fullPresentation')}</h2>
              <RichTextView content={project.fullDescription} className="mt-4 text-base" />
            </section>
          )}

          {/* Architecture diagram if present (e.g. OpenAI Analytics) */}
          {project.architectureLayers && project.architectureLayers.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">{t('projects.architecture')}</h2>
              <OpenAIArchitectureDiagram layers={project.architectureLayers} />
            </section>
          )}

          {/* Deep Case Study 10-section view */}
          {project.isCaseStudy && project.caseStudySections && project.caseStudySections.length > 0 ? (
            <section className="space-y-6">
              <div className="flex items-center gap-2.5 border-b border-theme pb-3">
                <Layers className="h-5 w-5 text-electric dark:text-cyanaccent" />
                <h2 className="font-display text-2xl font-bold">{t('projects.caseStudyTitle')}</h2>
              </div>
              <div className="space-y-5">
                {project.caseStudySections.map((sec) => (
                  <div key={sec.key} className="surface-card rounded-2xl p-6">
                    <h3 className="font-display text-lg font-bold text-electric dark:text-cyanaccent">
                      {sec.title}
                    </h3>
                    <RichTextView content={sec.content} className="mt-3 text-sm sm:text-base" />
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <>
              {project.problem && (
                <section className="surface-card rounded-2xl p-6 sm:p-7">
                  <h2 className="font-display text-xl font-bold">{t('projects.problem')}</h2>
                  <RichTextView content={project.problem} className="mt-3 text-sm sm:text-base" />
                </section>
              )}

              {project.objectives.length > 0 && (
                <section className="surface-card rounded-2xl p-6 sm:p-7">
                  <h2 className="font-display text-xl font-bold">{t('projects.objectives')}</h2>
                  <ul className="mt-4 space-y-2.5">
                    {project.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-secondary-theme sm:text-base">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric dark:text-cyanaccent" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.solution && (
                <section className="surface-card rounded-2xl p-6 sm:p-7">
                  <h2 className="font-display text-xl font-bold">{t('projects.solution')}</h2>
                  <RichTextView content={project.solution} className="mt-3 text-sm sm:text-base" />
                </section>
              )}
            </>
          )}

          {/* Gallery */}
          <section>
            <h2 className="mb-4 font-display text-2xl font-bold">{t('projects.gallery')}</h2>
            {project.gallery && project.gallery.length > 0 ? (
              <ProjectGallery images={project.gallery} projectTitle={project.title} />
            ) : (
              <div className="surface-card flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-12 text-center">
                <ImageIcon className="mb-3 h-8 w-8 text-muted" />
                <p className="text-sm font-medium">{t('projects.noGallery')}</p>
              </div>
            )}
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="lg:col-span-4 space-y-6">
          {project.features.length > 0 && (
            <section className="surface-card rounded-2xl p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {t('projects.features')}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-secondary-theme">
                {project.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric dark:bg-cyanaccent" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.contributions.length > 0 && (
            <section className="surface-card rounded-2xl p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {t('projects.contributions')}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-secondary-theme">
                {project.contributions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric dark:text-cyanaccent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.technologies.length > 0 && (
            <section className="surface-card rounded-2xl p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {t('projects.technologies')}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-theme bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          <div className="surface-card rounded-2xl p-6">
            <h3 className="font-display text-base font-bold">{t('projects.discussTitle')}</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {t('projects.discussDesc')}
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition hover:from-[#1D4ED8] hover:to-[#0284C7]"
            >
              {t('hero.contact')}
            </Link>
          </div>
        </aside>
      </div>

      {/* RELATED PROJECTS */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-theme pt-14">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
                {t('projects.relatedEyebrow')}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                {t('projects.relatedTitle')}
              </h2>
            </div>
            <Link
              to="/projets"
              className="text-sm font-medium text-electric hover:underline dark:text-cyanaccent"
            >
              {t('projects.seeAll')}
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProjectCard key={item._id} project={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
