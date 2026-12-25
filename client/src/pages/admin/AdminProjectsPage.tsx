import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  ExternalLink,
  Search,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { StatusBadge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { CATEGORY_LABELS, cn, resolveMediaUrl } from '../../utils/helpers';
import type { Project } from '../../types';

export function AdminProjectsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterPub, setFilterPub] = useState<'all' | 'published' | 'draft'>('all');

  const { data: projects, isLoading } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => adminApi.listProjects(),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Project> }) =>
      adminApi.patchProject(id, patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-projects'] });
      void qc.invalidateQueries({ queryKey: ['public-projects'] });
      void qc.invalidateQueries({ queryKey: ['public-bootstrap'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast.success('Projet mis à jour.');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteProject(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-projects'] });
      void qc.invalidateQueries({ queryKey: ['public-projects'] });
      void qc.invalidateQueries({ queryKey: ['public-bootstrap'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast.success('Projet supprimé.');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const filtered = (projects ?? []).filter((p) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    const matchPub =
      filterPub === 'all' ||
      (filterPub === 'published' && p.isPublished) ||
      (filterPub === 'draft' && !p.isPublished);
    return matchSearch && matchPub;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Gestion des projets</h1>
          <p className="mt-1 text-sm text-muted">
            Créez, modifiez, publiez, mettez en avant et gérez les galeries de vos projets.
          </p>
        </div>
        <Link
          to="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-soft"
        >
          <Plus className="h-4 w-4" />
          Ajouter un projet
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {(
            [
              ['all', 'Tous'],
              ['published', 'Publiés'],
              ['draft', 'Brouillons'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilterPub(val)}
              className={cn(
                'rounded-xl border px-3.5 py-2 text-xs font-medium transition',
                filterPub === val
                  ? 'border-electric bg-electric text-white'
                  : 'border-theme bg-[var(--bg-secondary)] text-secondary-theme hover:border-electric/45',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrer par titre..."
            className="input-field pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-theme bg-slate-500/[0.04] text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Projet</th>
                  <th className="px-4 py-3.5 font-semibold">Catégorie</th>
                  <th className="px-4 py-3.5 font-semibold">Statut</th>
                  <th className="px-4 py-3.5 font-semibold">Visibilité</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((proj) => (
                  <tr key={proj._id} className="transition hover:bg-slate-500/[0.03]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-theme bg-[#071426]">
                          {proj.coverImage?.url ? (
                            <img
                              src={resolveMediaUrl(proj.coverImage.url)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] font-semibold text-cyanaccent/80">
                              {proj.title.slice(0, 3)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{proj.title}</p>
                          <p className="truncate text-xs text-muted">/{proj.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-secondary-theme">
                      {CATEGORY_LABELS[proj.category]}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={proj.status} customLabel={proj.statusLabel} />
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                          proj.isPublished
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
                        )}
                      >
                        {proj.isPublished ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: proj._id,
                              patch: { isFeatured: !proj.isFeatured },
                            })
                          }
                          title={proj.isFeatured ? 'Retirer de la une' : 'Mettre en avant'}
                          className={cn(
                            'rounded-lg p-2 transition hover:bg-slate-500/10',
                            proj.isFeatured ? 'text-amber-500' : 'text-muted',
                          )}
                        >
                          <Star className={cn('h-4 w-4', proj.isFeatured && 'fill-current')} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: proj._id,
                              patch: { isPublished: !proj.isPublished },
                            })
                          }
                          title={proj.isPublished ? 'Passer en brouillon' : 'Publier'}
                          className="rounded-lg p-2 text-muted transition hover:bg-slate-500/10 hover:text-inherit"
                        >
                          {proj.isPublished ? (
                            <Eye className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        {proj.isPublished && (
                          <Link
                            to={`/projets/${proj.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Voir la page publique"
                            className="rounded-lg p-2 text-muted transition hover:bg-slate-500/10 hover:text-electric dark:hover:text-cyanaccent"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <Link
                          to={`/admin/projects/${proj._id}`}
                          title="Modifier"
                          className="rounded-lg p-2 text-muted transition hover:bg-slate-500/10 hover:text-electric dark:hover:text-cyanaccent"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Supprimer définitivement le projet « ${proj.title} » ?`,
                              )
                            ) {
                              deleteMutation.mutate(proj._id);
                            }
                          }}
                          title="Supprimer"
                          className="rounded-lg p-2 text-muted transition hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <p className="py-12 text-center text-sm text-muted">Aucun projet trouvé.</p>
          )}
        </div>
      )}
    </div>
  );
}
