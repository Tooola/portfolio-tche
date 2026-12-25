import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  BrainCircuit,
  Workflow,
  LayoutGrid,
  Cloud,
} from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { HeroCarousel } from '../../components/hero/HeroCarousel';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { Skeleton } from '../../components/ui/Skeleton';

const EXPERTISE_ICONS: Record<string, typeof Code2> = {
  code: Code2,
  brain: BrainCircuit,
  workflow: Workflow,
  layout: LayoutGrid,
  cloud: Cloud,
};

export function HomePage() {
  const { data: bootstrap, isLoading } = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.bootstrap,
    staleTime: 60_000,
  });

  const profile = bootstrap?.profile;
  const settings = bootstrap?.settings;
  const featured = bootstrap?.featuredProjects ?? [];
  const activeCampaigns = bootstrap?.activeCampaigns ?? [];
  const carouselConfig = bootstrap?.carouselConfig;

  return (
    <div className="relative overflow-hidden">
      {/* HERO (Default + Scheduled / Immediate Seasonal Campaigns Carousel) */}
      <HeroCarousel
        profile={profile}
        settings={settings}
        campaigns={activeCampaigns}
        carouselConfig={carouselConfig}
      />

      {/* EDITORIAL INTRO */}
      <section className="container-page py-16 sm:py-20">
        <div className="surface-card rounded-3xl p-6 sm:p-12">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
                Approche
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Des outils concrets pour des besoins réels
              </h2>
            </div>
            <div className="lg:col-span-8">
              <p className="text-base leading-relaxed text-secondary-theme sm:text-lg">
                {profile?.editorialIntro ||
                  "Je conçois et développe des solutions numériques qui transforment les idées en outils concrets. Du développement logiciel à l'intelligence artificielle, en passant par la digitalisation des processus et l'analyse de données, j'accompagne les organisations dans leurs défis technologiques."}
              </p>
              <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium">
                <Link
                  to="/a-propos"
                  className="inline-flex items-center gap-1.5 text-electric transition hover:gap-2.5 dark:text-cyanaccent"
                >
                  Découvrir mon parcours <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/competences"
                  className="inline-flex items-center gap-1.5 text-secondary-theme transition hover:text-electric dark:hover:text-cyanaccent"
                >
                  Voir les compétences techniques <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED PROJECTS */}
      <section className="container-page py-10 sm:py-16">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
              Portfolio
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Projets sélectionnés
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
              Une sélection de réalisations déployées, missions professionnelles, prototypes et
              projets événementiels présentés avec leurs statuts réels.
            </p>
          </div>
          <Link
            to="/projets"
            className="inline-flex items-center gap-1.5 rounded-xl border border-theme bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-medium transition hover:border-electric/50 hover:text-electric dark:hover:text-cyanaccent"
          >
            Tous les projets
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[420px] rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {featured.map((project) => (
              <ProjectCard key={project._id} project={project} featured />
            ))}
          </div>
        )}
      </section>

      {/* EXPERTISE */}
      <section className="container-page py-14 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
            Expertise
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Domaines d’intervention
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Une approche transversale reliant ingénierie logicielle, exploitation des données,
            expérience utilisateur et structuration technique.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(profile?.expertise ?? []).map((item, idx) => {
            const Icon = EXPERTISE_ICONS[item.icon] ?? Code2;
            return (
              <div
                key={`${item.title}-${idx}`}
                className="surface-card group rounded-2xl p-6 transition hover:border-electric/35 dark:hover:border-cyanaccent/30"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-theme bg-blue-500/10 text-electric transition group-hover:scale-105 dark:text-cyanaccent">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">{item.title}</h3>
                {item.subtitle && (
                  <p className="mt-1 text-xs font-medium text-electric/90 dark:text-cyanaccent/90">
                    {item.subtitle}
                  </p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-secondary-theme">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="container-page pt-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#071426] via-[#0B1E3A] to-[#05080F] px-6 py-10 text-slate-100 shadow-card sm:px-14 sm:py-16">
          <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-45" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#2563EB]/25 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyanaccent">
                Collaboration
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                Un projet numérique, une mission technique ou un poste à pourvoir ?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Entreprises, recruteurs et partenaires : échangeons sur vos besoins en
                développement web, digitalisation, analyse de données ou intégration de solutions
                intelligentes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:opacity-95"
              >
                Me contacter
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/experiences"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Voir mon parcours
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
