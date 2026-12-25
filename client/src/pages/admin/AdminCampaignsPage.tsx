import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Sparkles,
  CalendarClock,
  Rocket,
  Pause,
  Play,
  Copy,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  Save,
} from 'lucide-react';
import { adminApi, toMediaRef } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { HeroAmbientEffect } from '../../components/hero/HeroAmbientEffect';
import { useToast } from '../../context/ToastContext';
import {
  cn,
  formatDateTimeFr,
  normalizeOptionalUrl,
  resolveMediaUrl,
} from '../../utils/helpers';
import type {
  CampaignDisplayMode,
  CampaignPublishMode,
  CampaignVisualEffect,
  ComputedCampaignStatus,
  HeroCampaign,
  MediaRef,
} from '../../types';

interface CampaignFormState {
  title: string;
  publishMode: CampaignPublishMode;
  isEnabled: boolean;
  startAt: string;
  endAt: string;
  repeatYearly: boolean;
  priority: number;
  displayMode: CampaignDisplayMode;
  badgeLabel: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  backgroundImage: MediaRef | null;
  backgroundImageMobile: MediaRef | null;
  portraitOverride: MediaRef | null;
  logoOverride: MediaRef | null;
  overlayOpacity: number;
  accentColor: string;
  visualEffect: CampaignVisualEffect;
}

const EMPTY_FORM: CampaignFormState = {
  title: '',
  publishMode: 'draft',
  isEnabled: true,
  startAt: '',
  endAt: '',
  repeatYearly: false,
  priority: 10,
  displayMode: 'carousel-with-default',
  badgeLabel: '',
  headline: '',
  subtitle: '',
  ctaLabel: 'Découvrir mes projets',
  ctaUrl: '/projets',
  secondaryCtaLabel: 'Me contacter',
  secondaryCtaUrl: '/contact',
  backgroundImage: null,
  backgroundImageMobile: null,
  portraitOverride: null,
  logoOverride: null,
  overlayOpacity: 55,
  accentColor: '#2563EB',
  visualEffect: 'none',
};

const QUICK_TEMPLATES: Array<{ label: string; values: Partial<CampaignFormState> }> = [
  {
    label: 'Noël',
    values: {
      title: 'Joyeux Noël',
      badgeLabel: 'Joyeuses Fêtes',
      headline: 'Joyeux Noël et belles fêtes de fin d’année',
      subtitle:
        'Merci pour votre confiance tout au long de cette année. Je vous souhaite de très belles fêtes entouré de vos proches.',
      accentColor: '#DC2626',
      visualEffect: 'snow',
      overlayOpacity: 55,
      repeatYearly: true,
    },
  },
  {
    label: 'Nouvel An',
    values: {
      title: 'Bonne Année',
      badgeLabel: 'Nouvelle Année',
      headline: 'Bonne et heureuse nouvelle année',
      subtitle:
        'Nouvelle année, nouveaux projets numériques et nouvelles collaborations à bâtir ensemble.',
      accentColor: '#D97706',
      visualEffect: 'sparkles',
      overlayOpacity: 58,
      repeatYearly: true,
    },
  },
  {
    label: 'Pâques',
    values: {
      title: 'Joyeuses Pâques',
      badgeLabel: 'Pâques',
      headline: 'Joyeuses fêtes de Pâques',
      subtitle: 'Je vous adresse mes meilleurs vœux de paix, de joie et de renouveau.',
      accentColor: '#10B981',
      visualEffect: 'petals',
      overlayOpacity: 50,
      repeatYearly: false,
    },
  },
  {
    label: '1er Août (Bénin)',
    values: {
      title: 'Fête Nationale du Bénin',
      badgeLabel: '1er Août · Bénin',
      headline: 'Bonne fête de l’indépendance du Bénin',
      subtitle: 'Fier de contribuer au développement numérique depuis le Bénin.',
      accentColor: '#059669',
      visualEffect: 'confetti',
      overlayOpacity: 55,
      repeatYearly: true,
    },
  },
  {
    label: 'Annonce Pro',
    values: {
      title: 'Nouvelle annonce',
      badgeLabel: 'Actualité',
      headline: 'Disponible pour de nouvelles missions techniques',
      subtitle: 'Développement Full-Stack, Data Analytics, IA et digitalisation des processus.',
      accentColor: '#2563EB',
      visualEffect: 'none',
      overlayOpacity: 55,
      repeatYearly: false,
    },
  },
];

const STATUS_BADGES: Record<ComputedCampaignStatus, { label: string; className: string }> = {
  active: {
    label: 'En direct',
    className: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
  },
  scheduled: {
    label: 'Programmée',
    className: 'bg-blue-500/15 text-blue-700 border-blue-500/30 dark:text-cyanaccent',
  },
  expired: {
    label: 'Expirée',
    className: 'bg-slate-500/15 text-slate-600 border-slate-500/30 dark:text-slate-300',
  },
  paused: {
    label: 'En pause',
    className: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  },
  draft: {
    label: 'Brouillon',
    className: 'bg-slate-500/10 text-muted border-theme',
  },
};

function toInputDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminCampaignsPage() {
  const qc = useQueryClient();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CampaignFormState>(EMPTY_FORM);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-hero-campaigns'],
    queryFn: adminApi.listHeroCampaigns,
  });

  const invalidateAll = () => {
    void qc.invalidateQueries({ queryKey: ['admin-hero-campaigns'] });
    void qc.invalidateQueries({ queryKey: ['public-bootstrap'] });
    void qc.invalidateQueries({ queryKey: ['public-active-campaigns'] });
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        startAt: form.startAt ? new Date(form.startAt).toISOString() : null,
        endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
        ctaUrl: normalizeOptionalUrl(form.ctaUrl),
        secondaryCtaUrl: normalizeOptionalUrl(form.secondaryCtaUrl),
      };
      return editingId
        ? adminApi.updateHeroCampaign(editingId, payload)
        : adminApi.createHeroCampaign(payload);
    },
    onSuccess: (res) => {
      invalidateAll();
      toast.success(res.message || 'Campagne enregistrée.');
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.'),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => adminApi.toggleHeroCampaign(id),
    onSuccess: (res) => {
      invalidateAll();
      toast.success(res.message || 'Statut mis à jour.');
    },
  });

  const publishNowMutation = useMutation({
    mutationFn: (id: string) => adminApi.publishHeroCampaignNow(id),
    onSuccess: (res) => {
      invalidateAll();
      toast.success(res.message || 'Campagne publiée.');
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => adminApi.duplicateHeroCampaign(id),
    onSuccess: () => {
      invalidateAll();
      toast.success('Campagne dupliquée en brouillon.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteHeroCampaign(id),
    onSuccess: () => {
      invalidateAll();
      toast.success('Campagne supprimée.');
    },
  });

  const handleUpload = async (
    field: 'backgroundImage' | 'backgroundImageMobile' | 'portraitOverride' | 'logoOverride',
    file?: File,
  ) => {
    if (!file) return;
    setUploadingField(field);
    try {
      const asset = await adminApi.uploadImage(file, 'campaigns');
      setForm((prev) => ({ ...prev, [field]: toMediaRef(asset, prev.title) }));
      toast.success('Visuel importé.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur upload.');
    } finally {
      setUploadingField(null);
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: HeroCampaign) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      publishMode: item.publishMode,
      isEnabled: item.isEnabled,
      startAt: toInputDateTime(item.startAt),
      endAt: toInputDateTime(item.endAt),
      repeatYearly: item.repeatYearly,
      priority: item.priority,
      displayMode: item.displayMode,
      badgeLabel: item.badgeLabel || '',
      headline: item.headline || '',
      subtitle: item.subtitle || '',
      ctaLabel: item.ctaLabel || '',
      ctaUrl: item.ctaUrl || '',
      secondaryCtaLabel: item.secondaryCtaLabel || '',
      secondaryCtaUrl: item.secondaryCtaUrl || '',
      backgroundImage: item.backgroundImage || null,
      backgroundImageMobile: item.backgroundImageMobile || null,
      portraitOverride: item.portraitOverride || null,
      logoOverride: item.logoOverride || null,
      overlayOpacity: item.overlayOpacity ?? 55,
      accentColor: item.accentColor || '#2563EB',
      visualEffect: item.visualEffect || 'none',
    });
    setModalOpen(true);
  };

  const campaigns = data?.campaigns ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Bannières & Fêtes (Hero)</h1>
          <p className="mt-1 text-sm text-muted">
            Programmez des couvertures saisonnières (Noël, Pâques, Nouvel An, 1er Août…) ou
            publiez-les instantanément. Fuseau actif :{' '}
            <span className="font-medium text-[var(--text-primary)]">
              {data?.timeZone || 'Africa/Porto-Novo'}
            </span>
            .
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> Nouvelle bannière
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : campaigns.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-electric dark:text-cyanaccent">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold">Aucune bannière événementielle</h2>
          <p className="mt-2 max-w-md text-sm text-muted">
            Le Hero principal s’affiche actuellement normalement. Créez votre première bannière de
            fête ou annonce pour la publier immédiatement ou la programmer.
          </p>
          <Button className="mt-6" onClick={openNew}>
            <Plus className="h-4 w-4" /> Créer une bannière
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {campaigns.map((camp) => {
            const st = camp.computedStatus || 'draft';
            const badge = STATUS_BADGES[st];
            const bg = resolveMediaUrl(camp.backgroundImage?.url);
            return (
              <article
                key={camp._id}
                className="surface-card flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative h-36 overflow-hidden border-b border-theme bg-[#071426] p-4 text-white">
                  {bg ? (
                    <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(ellipse 80% 70% at 80% 20%, ${camp.accentColor}66, #071426 65%, #05080F 100%)`,
                      }}
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: `rgba(5,8,15,${(camp.overlayOpacity ?? 55) / 100})` }}
                  />
                  <div className="relative flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm',
                        badge.className,
                      )}
                    >
                      {badge.label}
                    </span>
                    <span className="rounded-md bg-black/45 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-sm">
                      Priorité {camp.priority}
                    </span>
                  </div>
                  <div className="relative mt-6">
                    <p className="truncate font-display text-lg font-bold">{camp.title}</p>
                    <p className="truncate text-xs text-slate-200/80">
                      {camp.headline || 'Utilise le titre du profil'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {camp.publishMode === 'immediate'
                        ? 'Publication immédiate'
                        : camp.publishMode === 'draft'
                          ? 'Brouillon'
                          : 'Programmée'}
                    </span>
                    {camp.repeatYearly && (
                      <span className="rounded-md bg-blue-500/10 px-2 py-0.5 font-medium text-electric dark:text-cyanaccent">
                        Annuelle
                      </span>
                    )}
                    <span className="rounded-md border border-theme px-2 py-0.5">
                      {camp.displayMode === 'replace-hero' ? 'Remplace le Hero' : 'Carrousel'}
                    </span>
                  </div>

                  {(camp.startAt || camp.endAt) && (
                    <p className="text-xs text-secondary-theme">
                      {camp.startAt ? `Du ${formatDateTimeFr(camp.startAt)}` : 'Immédiat'}
                      {camp.endAt ? ` au ${formatDateTimeFr(camp.endAt)}` : ' (sans fin)'}
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-theme pt-3">
                    {st !== 'active' && (
                      <Button
                        size="sm"
                        onClick={() => publishNowMutation.mutate(camp._id)}
                        loading={publishNowMutation.isPending}
                      >
                        <Rocket className="h-3.5 w-3.5" /> Publier
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleMutation.mutate(camp._id)}
                    >
                      {camp.isEnabled ? (
                        <>
                          <Pause className="h-3.5 w-3.5" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" /> Activer
                        </>
                      )}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => openEdit(camp)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      title="Dupliquer"
                      onClick={() => duplicateMutation.mutate(camp._id)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="ml-auto text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                      onClick={() => {
                        if (window.confirm(`Supprimer la bannière « ${camp.title} » ?`)) {
                          deleteMutation.mutate(camp._id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Modifier la bannière' : 'Nouvelle bannière événementielle'}
        maxWidth="4xl"
      >
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-6"
        >
          {/* Quick templates */}
          {!editingId && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Modèles rapides
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, ...tpl.values }))}
                    className="rounded-lg border border-theme bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium transition hover:border-electric/50 hover:text-electric dark:hover:text-cyanaccent"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live mini preview */}
          <div className="relative overflow-hidden rounded-2xl border border-theme bg-[#071426] p-6 text-white">
            {form.backgroundImage?.url ? (
              <img
                src={resolveMediaUrl(form.backgroundImage.url)}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 80% 60% at 75% 20%, ${form.accentColor}66, #071426 60%, #05080F 100%)`,
                }}
              />
            )}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ backgroundColor: `rgba(5,8,15,${form.overlayOpacity / 100})` }}
            />
            <HeroAmbientEffect effect={form.visualEffect} accentColor={form.accentColor} />
            <div className="relative max-w-xl">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300">
                Aperçu en direct
              </p>
              {form.badgeLabel && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold"
                  style={{ borderColor: `${form.accentColor}99`, backgroundColor: `${form.accentColor}30` }}
                >
                  <Sparkles className="h-3 w-3" /> {form.badgeLabel}
                </span>
              )}
              <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight">
                {form.headline || form.title || 'Titre de votre bannière'}
              </h3>
              <p className="mt-2 text-sm text-slate-200/90">
                {form.subtitle || 'Message d’accompagnement ou vœux pour l’événement.'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Nom interne *</label>
              <input
                type="text"
                required
                placeholder="ex. Noël 2026"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Badge affiché</label>
              <input
                type="text"
                placeholder="ex. Joyeuses Fêtes 2026"
                value={form.badgeLabel}
                onChange={(e) => setForm({ ...form, badgeLabel: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Titre principal (Headline)</label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Sous-titre / message</label>
              <textarea
                rows={2}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          {/* Scheduling */}
          <div className="rounded-2xl border border-theme bg-[var(--bg-primary)] p-4 space-y-4">
            <h3 className="font-display text-sm font-bold">Publication & programmation</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ['draft', 'Brouillon'],
                  ['immediate', 'Publier sur-le-champ'],
                  ['scheduled', 'Programmer'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setForm({ ...form, publishMode: mode })}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                    form.publishMode === mode
                      ? 'border-electric bg-electric text-white'
                      : 'border-theme bg-[var(--bg-secondary)] hover:border-electric/45',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">
                  Date / heure de début {form.publishMode === 'scheduled' ? '*' : '(optionnel)'}
                </label>
                <input
                  type="datetime-local"
                  value={form.startAt}
                  onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">
                  Date / heure de fin {form.publishMode === 'scheduled' ? '*' : '(optionnel)'}
                </label>
                <input
                  type="datetime-local"
                  value={form.endAt}
                  onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form.repeatYearly}
                  onChange={(e) => setForm({ ...form, repeatYearly: e.target.checked })}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Répéter chaque année
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form.isEnabled}
                  onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Campagne activée
              </label>
              <select
                value={form.displayMode}
                onChange={(e) =>
                  setForm({ ...form, displayMode: e.target.value as CampaignDisplayMode })
                }
                className="input-field py-1.5 text-xs"
              >
                <option value="carousel-with-default">Défiler avec le Hero principal</option>
                <option value="replace-hero">Remplacer le Hero principal</option>
              </select>
            </div>
          </div>

          {/* Visuals & Effects */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Effet d’ambiance</label>
              <select
                value={form.visualEffect}
                onChange={(e) =>
                  setForm({ ...form, visualEffect: e.target.value as CampaignVisualEffect })
                }
                className="input-field"
              >
                <option value="none">Aucun</option>
                <option value="snow">Neige douce (Noël)</option>
                <option value="sparkles">Étincelles (Nouvel An)</option>
                <option value="confetti">Confettis discrets (Fête)</option>
                <option value="petals">Pétales (Pâques / Printemps)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Couleur d’accent</label>
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="h-10 w-full cursor-pointer rounded-xl border border-theme bg-transparent p-1"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Voile sombre ({form.overlayOpacity}%)
              </label>
              <input
                type="range"
                min={0}
                max={90}
                value={form.overlayOpacity}
                onChange={(e) => setForm({ ...form, overlayOpacity: Number(e.target.value) })}
                className="mt-2.5 w-full accent-[#2563EB]"
              />
            </div>
          </div>

          {/* Media upload slots */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['backgroundImage', 'Fond Desktop'],
                ['backgroundImageMobile', 'Fond Mobile'],
                ['portraitOverride', 'Portrait spécial'],
                ['logoOverride', 'Logo spécial fête'],
              ] as const
            ).map(([field, label]) => (
              <div key={field} className="rounded-xl border border-theme p-3">
                <p className="mb-2 text-xs font-medium">{label}</p>
                <div className="mb-2 flex h-20 items-center justify-center overflow-hidden rounded-lg bg-[#071426]">
                  {form[field]?.url ? (
                    <img
                      src={resolveMediaUrl(form[field]!.url)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-400">Optionnel</span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-theme px-2 py-1 text-[11px] font-medium hover:border-electric/50">
                    {uploadingField === field ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Upload className="h-3 w-3" />
                    )}
                    Importer
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload(field, e.target.files?.[0])}
                    />
                  </label>
                  {form[field]?.url && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, [field]: null }))}
                      className="rounded-lg border border-theme px-2 py-1 text-[11px] text-rose-500"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Texte bouton 1</label>
              <input
                type="text"
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Lien bouton 1</label>
              <input
                type="text"
                value={form.ctaUrl}
                onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                placeholder="/projets"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Texte bouton 2</label>
              <input
                type="text"
                value={form.secondaryCtaLabel}
                onChange={(e) => setForm({ ...form, secondaryCtaLabel: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Priorité</label>
              <input
                type="number"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-theme pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              <Save className="h-4 w-4" /> Enregistrer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
