import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Eye,
  Activity,
  Clock,
  UserCheck,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  RefreshCw,
  Trash2,
  Info,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { cn, formatDateTimeFr, formatDurationFr } from '../../utils/helpers';

type RangeKey = '24h' | '7d' | '30d' | 'all';

const RANGES: Array<{ value: RangeKey; label: string }> = [
  { value: '24h', label: '24 h' },
  { value: '7d', label: '7 jours' },
  { value: '30d', label: '30 jours' },
  { value: 'all', label: 'Tout' },
];

const DEVICE_LABELS: Record<string, { label: string; icon: typeof Monitor }> = {
  mobile: { label: 'Mobile', icon: Smartphone },
  tablet: { label: 'Tablette', icon: Tablet },
  desktop: { label: 'Ordinateur', icon: Monitor },
};

function BreakdownList({
  title,
  items,
  emptyText = 'Aucune donnée',
}: {
  title: string;
  items: Array<{ label: string; count: number; sub?: string }>;
  emptyText?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const total = items.reduce((acc, i) => acc + i.count, 0);

  return (
    <section className="surface-card rounded-2xl p-5 sm:p-6">
      <h2 className="font-display text-base font-bold">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-6 text-center text-xs text-muted">{emptyText}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <div key={`${item.label}-${item.sub || ''}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium">
                    {item.label}
                    {item.sub && <span className="text-muted"> · {item.sub}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-500/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8]"
                    style={{ width: `${Math.max(4, Math.round((item.count / max) * 100))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function AdminAnalyticsPage() {
  const [range, setRange] = useState<RangeKey>('7d');
  const qc = useQueryClient();
  const toast = useToast();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['admin-analytics', range],
    queryFn: () => adminApi.getAnalytics(range),
    refetchInterval: 30_000,
  });

  const clearMutation = useMutation({
    mutationFn: () => adminApi.clearAnalytics(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-analytics'] });
      toast.success('Historique des statistiques réinitialisé.');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const summary = data?.summary;
  const maxDaily = Math.max(1, ...(data?.dailySeries ?? []).map((d) => d.views));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Statistiques de visite</h1>
          <p className="mt-1 text-sm text-muted">
            Audience, temps passé, provenance, appareils et contacts identifiés volontairement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-theme bg-[var(--bg-secondary)] p-1">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRange(r.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                  range === r.value
                    ? 'bg-electric text-white'
                    : 'text-secondary-theme hover:text-[var(--text-primary)]',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <Button size="sm" variant="secondary" onClick={() => void refetch()} loading={isFetching}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
            title="Réinitialiser les statistiques"
            onClick={() => {
              if (window.confirm('Effacer tout l’historique de statistiques ?')) {
                clearMutation.mutate();
              }
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Transparency note on visitor identity */}
      <div className="flex items-start gap-3 rounded-2xl border border-theme bg-blue-500/[0.06] px-4 py-3 text-xs text-secondary-theme">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric dark:text-cyanaccent" />
        <p className="leading-relaxed">
          Respect de la vie privée : les visiteurs simples restent <strong>anonymes</strong> (identifiant aléatoire haché, aucune adresse IP brute stockée). Leur <strong>nom et e-mail</strong> n’apparaissent que lorsqu’ils remplissent volontairement le formulaire de contact.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Visiteurs uniques</span>
                <Users className="h-4 w-4 text-electric dark:text-cyanaccent" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold">
                {summary?.uniqueVisitors ?? 0}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Pages vues</span>
                <Eye className="h-4 w-4 text-electric dark:text-cyanaccent" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold">
                {summary?.totalViews ?? 0}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Actifs (5 min)</span>
                <Activity className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {summary?.activeNow ?? 0}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Temps moyen / page</span>
                <Clock className="h-4 w-4 text-electric dark:text-cyanaccent" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold">
                {formatDurationFr(summary?.avgDurationSeconds)}
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Identifiés (contact)</span>
                <UserCheck className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold">
                {summary?.identifiedVisitors ?? 0}
              </p>
            </div>
          </div>

          {/* Daily chart */}
          <section className="surface-card rounded-2xl p-5 sm:p-6">
            <h2 className="font-display text-base font-bold">Activité quotidienne</h2>
            {(data?.dailySeries ?? []).length === 0 ? (
              <p className="py-10 text-center text-xs text-muted">
                Aucune visite enregistrée sur cette période.
              </p>
            ) : (
              <div className="mt-6 flex h-44 items-end gap-2 overflow-x-auto pb-2">
                {data?.dailySeries.map((point) => {
                  const heightPct = Math.max(8, Math.round((point.views / maxDaily) * 100));
                  return (
                    <div
                      key={point.date}
                      className="flex min-w-[38px] flex-1 flex-col items-center gap-1.5"
                      title={`${point.date} : ${point.views} vue(s), ${point.uniqueVisitors} visiteur(s)`}
                    >
                      <span className="text-[10px] font-medium tabular-nums text-muted">
                        {point.views}
                      </span>
                      <div className="flex h-28 w-full max-w-[36px] items-end rounded-lg bg-slate-500/10">
                        <div
                          className="w-full rounded-lg bg-gradient-to-t from-[#2563EB] to-[#38BDF8]"
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted">{point.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Breakdowns */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <BreakdownList
              title="Pays"
              items={(data?.countries ?? []).map((c) => ({ label: c.label, count: c.count }))}
            />
            <BreakdownList
              title="Villes"
              items={(data?.cities ?? []).map((c) => ({
                label: c.city,
                sub: c.country,
                count: c.count,
              }))}
            />
            <BreakdownList
              title="Sources de trafic"
              items={(data?.referrers ?? []).map((r) => ({ label: r.label, count: r.count }))}
            />
            <BreakdownList
              title="Appareils"
              items={(data?.devices ?? []).map((d) => ({
                label: DEVICE_LABELS[d.label]?.label || d.label,
                count: d.count,
              }))}
            />
            <BreakdownList
              title="Systèmes (OS)"
              items={(data?.operatingSystems ?? []).map((o) => ({ label: o.label, count: o.count }))}
            />
            <BreakdownList
              title="Navigateurs"
              items={(data?.browsers ?? []).map((b) => ({ label: b.label, count: b.count }))}
            />
          </div>

          {/* Top pages */}
          <section className="surface-card overflow-hidden rounded-2xl">
            <div className="border-b border-theme px-5 py-4 sm:px-6">
              <h2 className="font-display text-base font-bold">Pages les plus consultées</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="border-b border-theme bg-slate-500/[0.04] text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Page</th>
                    <th className="px-4 py-3 font-semibold">Vues</th>
                    <th className="px-5 py-3 text-right font-semibold">Temps moyen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {(data?.topPages ?? []).map((p) => (
                    <tr key={p.path}>
                      <td className="px-5 py-3 font-medium">{p.path}</td>
                      <td className="px-4 py-3 tabular-nums">{p.views}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-muted">
                        {formatDurationFr(p.avgDurationSeconds)}
                      </td>
                    </tr>
                  ))}
                  {(data?.topPages ?? []).length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-5 py-8 text-center text-xs text-muted">
                        Aucune page enregistrée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent visits */}
          <section className="surface-card overflow-hidden rounded-2xl">
            <div className="border-b border-theme px-5 py-4 sm:px-6">
              <h2 className="font-display text-base font-bold">Dernières visites</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
                <thead className="border-b border-theme bg-slate-500/[0.04] text-[11px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Visiteur</th>
                    <th className="px-4 py-3 font-semibold">Page & Source</th>
                    <th className="px-4 py-3 font-semibold">Localisation</th>
                    <th className="px-4 py-3 font-semibold">Appareil</th>
                    <th className="px-4 py-3 font-semibold">Durée</th>
                    <th className="px-5 py-3 text-right font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {(data?.recentVisits ?? []).map((visit) => {
                    const DevIcon = DEVICE_LABELS[visit.deviceType]?.icon ?? Monitor;
                    const shortAnon = visit.visitorId.slice(-4).toUpperCase();
                    return (
                      <tr key={visit._id} className="hover:bg-slate-500/[0.03]">
                        <td className="px-5 py-3">
                          {visit.identifiedEmail ? (
                            <div>
                              <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                                {visit.identifiedName || 'Contact'}
                              </p>
                              <p className="text-[11px] text-muted">{visit.identifiedEmail}</p>
                            </div>
                          ) : (
                            <span className="inline-flex rounded-md border border-theme px-2 py-0.5 text-[11px] font-medium text-muted">
                              Anonyme #{shortAnon}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{visit.path}</p>
                          <p className="text-[11px] text-muted">{visit.referrerSource}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 text-secondary-theme">
                            <Globe className="h-3.5 w-3.5 shrink-0 text-muted" />
                            <span>
                              {[visit.city, visit.country].filter(Boolean).join(', ') || 'Inconnu'}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <DevIcon className="h-3.5 w-3.5 shrink-0 text-muted" />
                            <div>
                              <p className="text-secondary-theme">
                                {visit.browser} · {visit.os}
                              </p>
                              {visit.screenWidth ? (
                                <p className="text-[10px] text-muted">
                                  {visit.screenWidth}×{visit.screenHeight}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-secondary-theme">
                          {formatDurationFr(visit.durationSeconds)}
                        </td>
                        <td className="px-5 py-3 text-right text-xs text-muted whitespace-nowrap">
                          {formatDateTimeFr(visit.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                  {(data?.recentVisits ?? []).length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-xs text-muted">
                        Aucune visite enregistrée pour le moment. Ouvrez le site public pour voir les premières données apparaître.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
