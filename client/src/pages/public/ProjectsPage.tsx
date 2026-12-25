import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useLanguage, type TranslationKey } from '../../context/LanguageContext';
import { localizeProject } from '../../utils/i18nContent';
import { cn, PROJECT_CATEGORIES } from '../../utils/helpers';

export function ProjectsPage() {
  const { lang, t } = useLanguage();
  useDocumentMeta({
    title: 'Portfolio & Projets — FAYOMI Jésutola Ezéchias',
    description:
      'Découvrez les projets web, solutions métier, API d’analyse et d’intelligence artificielle, prototypes et études UI/UX.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('categorie') || 'all';
  const [search, setSearch] = useState('');

  const { data: projects, isLoading } = useQuery({
    queryKey: ['public-projects'],
    queryFn: () => publicApi.getProjects(),
  });

  const filtered = useMemo(() => {
    const list = (projects ?? []).map((p) => localizeProject(p, lang));
    const query = search.trim().toLowerCase();
    return list.filter((p) => {
      const matchCat = activeCategory === 'all' || p.category === activeCategory;
      const matchSearch =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query) ||
        p.technologies.some((tItem) => tItem.toLowerCase().includes(query));
      return matchCat && matchSearch;
    });
  }, [projects, activeCategory, search, lang]);

  const setCategory = (value: string) => {
    if (value === 'all') {
      searchParams.delete('categorie');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ categorie: value }, { replace: true });
    }
  };

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
          {t('projects.eyebrow')}
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          {t('projects.title')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-secondary-theme">
          {t('projects.subtitle')}
        </p>
      </div>

      {/* Filters */}
      <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="no-scrollbar -mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="tablist"
          aria-label="Filtrer les projets par catégorie"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.value)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-medium transition sm:text-sm',
                  active
                    ? 'border-electric bg-electric text-white shadow-soft'
                    : 'border-theme bg-[var(--bg-secondary)] text-secondary-theme hover:border-electric/45 hover:text-electric dark:hover:text-cyanaccent',
                )}
              >
                {t(`cat.${cat.value}` as TranslationKey)}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('projects.searchPlaceholder')}
            className="input-field pl-10"
            aria-label="Rechercher un projet"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs text-muted">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>
          {isLoading
            ? 'Chargement des projets...'
            : `${filtered.length} projet${filtered.length > 1 ? 's' : ''} affiché${filtered.length > 1 ? 's' : ''}`}
        </span>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-[410px] rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Aucun projet ne correspond à ce filtre"
            description="Essayez une autre catégorie ou effacez votre recherche pour consulter l’ensemble des projets publiés."
            action={
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setSearch('');
                }}
                className="rounded-xl bg-electric px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Réinitialiser les filtres
              </button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
