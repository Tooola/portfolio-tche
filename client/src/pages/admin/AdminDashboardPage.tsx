import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FolderKanban,
  Rocket,
  FileEdit,
  Briefcase,
  Mail,
  Plus,
  ArrowRight,
  GraduationCap,
  Cpu,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/Badge';
import { formatDateTimeFr } from '../../utils/helpers';

export function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.getDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const c = data?.counts;
  const stats = [
    {
      label: 'Total projets',
      value: c?.totalProjects ?? 0,
      icon: FolderKanban,
      to: '/admin/projects',
    },
    {
      label: 'Projets déployés',
      value: c?.deployedProjects ?? 0,
      icon: Rocket,
      to: '/admin/projects',
    },
    {
      label: 'En brouillon',
      value: c?.draftProjects ?? 0,
      icon: FileEdit,
      to: '/admin/projects',
    },
    {
      label: 'Expériences',
      value: c?.totalExperiences ?? 0,
      icon: Briefcase,
      to: '/admin/experiences',
    },
    {
      label: 'Messages reçus',
      value: c?.totalMessages ?? 0,
      sub: c?.unreadMessages ? `${c.unreadMessages} non lu(s)` : undefined,
      icon: Mail,
      to: '/admin/messages',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Tableau de bord</h1>
          <p className="mt-1 text-sm text-muted">
            Données en temps réel issues directement de MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-soft"
          >
            <Plus className="h-4 w-4" />
            Nouveau projet
          </Link>
          <Link
            to="/admin/profile"
            className="inline-flex items-center gap-2 rounded-xl border border-theme bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-medium transition hover:border-electric/45"
          >
            Modifier le profil / CV
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="surface-card group rounded-2xl p-5 transition hover:border-electric/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">{stat.label}</span>
                <Icon className="h-4 w-4 text-electric dark:text-cyanaccent" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold">{stat.value}</p>
              {stat.sub && (
                <p className="mt-1 text-xs font-medium text-cyanaccent">{stat.sub}</p>
              )}
            </Link>
          );
        })}
      </div>

      {/* Secondary summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/admin/education"
          className="surface-card flex items-center justify-between rounded-2xl p-5 hover:border-electric/40"
        >
          <div className="flex items-center gap-3">
            <GraduationCap className="h-5 w-5 text-electric dark:text-cyanaccent" />
            <div>
              <p className="text-sm font-semibold">{c?.totalEducation ?? 0} formations</p>
              <p className="text-xs text-muted">Diplômes & certifications</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
        <Link
          to="/admin/skills"
          className="surface-card flex items-center justify-between rounded-2xl p-5 hover:border-electric/40"
        >
          <div className="flex items-center gap-3">
            <Cpu className="h-5 w-5 text-electric dark:text-cyanaccent" />
            <div>
              <p className="text-sm font-semibold">{c?.totalSkills ?? 0} compétences</p>
              <p className="text-xs text-muted">{c?.totalSkillCategories ?? 0} catégories</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
        <Link
          to="/admin/settings"
          className="surface-card flex items-center justify-between rounded-2xl p-5 hover:border-electric/40"
        >
          <div>
            <p className="text-sm font-semibold">SEO & paramètres globaux</p>
            <p className="text-xs text-muted">Thème, méta, réseaux, WhatsApp</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted" />
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-card rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Derniers projets modifiés</h2>
            <Link to="/admin/projects" className="text-xs font-medium text-electric dark:text-cyanaccent">
              Gérer
            </Link>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {(data?.recentProjects ?? []).map((proj) => (
              <Link
                key={proj._id}
                to={`/admin/projects/${proj._id}`}
                className="flex items-center justify-between gap-3 py-3 transition hover:opacity-80"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{proj.title}</p>
                  <p className="text-xs text-muted">
                    {proj.isPublished ? 'Publié' : 'Brouillon'} · Mis à jour le{' '}
                    {formatDateTimeFr(proj.updatedAt)}
                  </p>
                </div>
                <StatusBadge status={proj.status} />
              </Link>
            ))}
          </div>
        </section>

        <section className="surface-card rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Messages récents</h2>
            <Link to="/admin/messages" className="text-xs font-medium text-electric dark:text-cyanaccent">
              Ouvrir la boîte
            </Link>
          </div>
          {(data?.recentMessages ?? []).length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              Aucun message reçu pour le moment.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {(data?.recentMessages ?? []).map((msg) => (
                <Link
                  key={msg._id}
                  to="/admin/messages"
                  className="flex items-start justify-between gap-3 py-3 transition hover:opacity-80"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{msg.subject}</p>
                    <p className="truncate text-xs text-muted">
                      {msg.name} · {msg.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      msg.status === 'unread'
                        ? 'bg-blue-500/15 text-electric dark:text-cyanaccent'
                        : 'bg-slate-500/10 text-muted'
                    }`}
                  >
                    {msg.status === 'unread'
                      ? 'Non lu'
                      : msg.status === 'archived'
                        ? 'Archivé'
                        : 'Lu'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
