import { useQuery } from '@tanstack/react-query';
import { Code2, BrainCircuit, LayoutGrid, Server, Layers } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useLanguage } from '../../context/LanguageContext';
import { localizeSkillCategory } from '../../utils/i18nContent';

const ICON_MAP: Record<string, typeof Code2> = {
  code: Code2,
  brain: BrainCircuit,
  layout: LayoutGrid,
  server: Server,
  layers: Layers,
};

export function SkillsPage() {
  const { lang, t } = useLanguage();
  useDocumentMeta({
    title:
      lang === 'en'
        ? 'Technical Skills — FAYOMI Jésutola Ezéchias'
        : 'Compétences techniques — FAYOMI Jésutola Ezéchias',
    description:
      lang === 'en'
        ? 'Categorized skills in software development, data analytics & AI, UI/UX design, and infrastructure.'
        : 'Compétences structurées en développement logiciel, data analytics & IA, UI/UX design et infrastructure.',
  });

  const { data: rawCategories, isLoading } = useQuery({
    queryKey: ['public-skills'],
    queryFn: publicApi.getSkills,
  });
  const categories = rawCategories?.map((c) => localizeSkillCategory(c, lang));

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
          {t('skills.eyebrow')}
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          {t('skills.title')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-secondary-theme">
          {t('skills.subtitle')}
        </p>
      </div>

      <div className="mt-12">
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-60 rounded-2xl" />
            ))}
          </div>
        ) : !categories || categories.length === 0 ? (
          <EmptyState
            title="Compétences en cours de publication"
            description="Les catégories et compétences seront affichées ici dès leur configuration dans le CMS."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] ?? Layers;
              return (
                <section
                  key={cat._id}
                  className="surface-card flex flex-col rounded-3xl p-7 transition hover:border-electric/35 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-theme bg-blue-500/10 text-electric dark:text-cyanaccent">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold">{cat.name}</h2>
                      {cat.description && (
                        <p className="mt-1 text-sm leading-relaxed text-muted">{cat.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {(cat.skills ?? []).map((skill) => (
                      <span
                        key={skill._id}
                        title={skill.description || undefined}
                        className="rounded-xl border border-theme bg-[var(--bg-primary)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-electric/40 dark:hover:border-cyanaccent/40"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
