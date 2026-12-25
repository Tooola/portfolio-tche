import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, Cpu, Layout, Sparkles, Globe } from 'lucide-react';
import type { Project } from '../../types';
import { CATEGORY_LABELS, cn, resolveMediaUrl } from '../../utils/helpers';
import { useLanguage, type TranslationKey } from '../../context/LanguageContext';
import { StatusBadge } from '../ui/Badge';

const CATEGORY_VISUALS: Record<
  Project['category'],
  { gradient: string; icon: typeof Layers; code: string }
> = {
  'data-ai': {
    gradient: 'from-[#071426] via-[#102B50] to-[#0E3A5F]',
    icon: Cpu,
    code: 'DATA & AI',
  },
  'business-solutions': {
    gradient: 'from-[#050B16] via-[#0B2242] to-[#12305A]',
    icon: Layers,
    code: 'BUSINESS',
  },
  'web-development': {
    gradient: 'from-[#060E1D] via-[#0D2140] to-[#102B50]',
    icon: Globe,
    code: 'WEB APP',
  },
  'ui-ux-design': {
    gradient: 'from-[#091224] via-[#162749] to-[#12355B]',
    icon: Layout,
    code: 'UI / UX',
  },
  'prototypes-concepts': {
    gradient: 'from-[#050B14] via-[#0E1E36] to-[#133252]',
    icon: Sparkles,
    code: 'CONCEPT',
  },
};

export function ProjectVisualFallback({
  project,
  className,
}: {
  project: Pick<Project, 'title' | 'category' | 'isCaseStudy'>;
  className?: string;
}) {
  const vis = CATEGORY_VISUALS[project.category] ?? CATEGORY_VISUALS['web-development'];
  const Icon = vis.icon;

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br p-5 text-slate-100',
        vis.gradient,
        className,
      )}
    >
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#2563EB]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 left-8 h-32 w-32 rounded-full bg-[#38BDF8]/15 blur-2xl" />

      <div className="relative flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyanaccent backdrop-blur-sm">
          <Icon className="h-3 w-3" />
          {vis.code}
        </span>
        {project.isCaseStudy && (
          <span className="rounded-full border border-cyanaccent/30 bg-cyanaccent/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cyanaccent">
            Étude de cas
          </span>
        )}
      </div>

      <div className="relative mt-6">
        <p className="font-display text-lg font-bold tracking-tight text-white/95 line-clamp-2">
          {project.title}
        </p>
        <p className="mt-1 text-[11px] text-slate-300/75">
          Visuel à importer depuis le CMS
        </p>
      </div>
    </div>
  );
}

export function ProjectCard({
  project,
  featured = false,
}: {
  project: Project;
  featured?: boolean;
}) {
  const { lang, t } = useLanguage();
  const coverUrl = resolveMediaUrl(project.coverImage?.url);
  const categoryLabel =
    lang === 'en' ? t(`cat.${project.category}` as TranslationKey) : CATEGORY_LABELS[project.category];

  return (
    <article
      className={cn(
        'surface-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-electric/35 hover:shadow-card dark:hover:border-cyanaccent/30',
        featured && 'md:col-span-1',
      )}
    >
      <Link to={`/projets/${project.slug}`} className="relative block aspect-[16/10] overflow-hidden border-b border-theme">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={project.coverImage?.alt || project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <ProjectVisualFallback project={project} />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-electric dark:text-cyanaccent">
            {categoryLabel}
          </span>
          <StatusBadge status={project.status} customLabel={project.statusLabel} />
        </div>

        <Link to={`/projets/${project.slug}`} className="mt-3 block">
          <h3 className="font-display text-xl font-bold leading-snug transition-colors group-hover:text-electric dark:group-hover:text-cyanaccent">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-secondary-theme line-clamp-3">
          {project.shortDescription}
        </p>

        <div className="mt-4 text-xs text-muted">
          <span className="font-medium text-secondary-theme">{t('projects.context')} :</span> {project.participationType}
        </div>

        {project.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-theme bg-slate-900/[0.03] px-2.5 py-1 text-[11px] font-medium text-secondary-theme dark:bg-white/[0.04]"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 4 && (
              <span className="rounded-md px-2 py-1 text-[11px] text-muted">
                +{project.technologies.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-6 border-t border-theme pt-4">
          <Link
            to={`/projets/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric transition group-hover:gap-2.5 dark:text-cyanaccent"
          >
            {t('projects.discover')}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
