import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Upload, Trash2, ImagePlus, Loader2 } from 'lucide-react';
import { adminApi, toMediaRef } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { SimpleTextEditor } from '../../components/ui/RichText';
import { TagListInput } from '../../components/ui/TagListInput';
import { useToast } from '../../context/ToastContext';
import { normalizeOptionalUrl, resolveMediaUrl, slugifyClient } from '../../utils/helpers';
import type { MediaRef, ProjectCategory, ProjectStatus } from '../../types';

interface ProjectFormState {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  problem: string;
  objectives: string[];
  solution: string;
  features: string[];
  contributions: string[];
  technologies: string[];
  category: ProjectCategory;
  participationType: string;
  role: string;
  status: ProjectStatus;
  statusLabel: string;
  disclaimer: string;
  note: string;
  coverImage: MediaRef | null;
  gallery: MediaRef[];
  demoUrl: string;
  githubUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  isCaseStudy: boolean;
  priority: number;
  displayOrder: number;
}

const DEFAULT_FORM: ProjectFormState = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  problem: '',
  objectives: [],
  solution: '',
  features: [],
  contributions: [],
  technologies: [],
  category: 'web-development',
  participationType: 'Projet personnel',
  role: '',
  status: 'prototype',
  statusLabel: '',
  disclaimer: '',
  note: '',
  coverImage: null,
  gallery: [],
  demoUrl: '',
  githubUrl: '',
  isFeatured: false,
  isPublished: false,
  isCaseStudy: false,
  priority: 0,
  displayOrder: 0,
};

export function AdminProjectEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();

  const [form, setForm] = useState<ProjectFormState>(DEFAULT_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const { data: existing, isLoading } = useQuery({
    queryKey: ['admin-project', id],
    queryFn: () => adminApi.getProject(id!),
    enabled: !isNew,
  });

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title,
        slug: existing.slug,
        shortDescription: existing.shortDescription,
        fullDescription: existing.fullDescription || '',
        problem: existing.problem || '',
        objectives: existing.objectives || [],
        solution: existing.solution || '',
        features: existing.features || [],
        contributions: existing.contributions || [],
        technologies: existing.technologies || [],
        category: existing.category,
        participationType: existing.participationType || 'Projet personnel',
        role: existing.role || '',
        status: existing.status,
        statusLabel: existing.statusLabel || '',
        disclaimer: existing.disclaimer || '',
        note: existing.note || '',
        coverImage: existing.coverImage || null,
        gallery: existing.gallery || [],
        demoUrl: existing.demoUrl || '',
        githubUrl: existing.githubUrl || '',
        isFeatured: existing.isFeatured,
        isPublished: existing.isPublished,
        isCaseStudy: existing.isCaseStudy,
        priority: existing.priority ?? 0,
        displayOrder: existing.displayOrder ?? 0,
      });
      setSlugTouched(true);
    }
  }, [existing]);

  const update = <K extends keyof ProjectFormState>(key: K, value: ProjectFormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugTouched) {
        next.slug = slugifyClient(String(value));
      }
      return next;
    });
  };

  const handleCoverUpload = async (file?: File) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const asset = await adminApi.uploadImage(file, 'projects');
      update('coverImage', toMediaRef(asset, form.title));
      toast.success('Image de couverture importée.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de l'import.");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const assets = await adminApi.uploadGallery(Array.from(files), 'gallery');
      update('gallery', [...form.gallery, ...assets.map((a) => toMediaRef(a, form.title))]);
      toast.success(`${assets.length} image(s) ajoutée(s) à la galerie.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de l'import.");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSave = async (e: React.FormEvent, publishOverride?: boolean) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        demoUrl: normalizeOptionalUrl(form.demoUrl),
        githubUrl: normalizeOptionalUrl(form.githubUrl),
        isPublished: publishOverride !== undefined ? publishOverride : form.isPublished,
        ...(existing
          ? {
              caseStudySections: existing.caseStudySections,
              architectureLayers: existing.architectureLayers,
            }
          : {}),
      };

      if (isNew) {
        await adminApi.createProject(payload);
        toast.success('Projet créé avec succès.');
      } else {
        await adminApi.updateProject(id!, payload);
        toast.success('Projet mis à jour avec succès.');
      }
      void qc.invalidateQueries({ queryKey: ['admin-projects'] });
      void qc.invalidateQueries({ queryKey: ['public-projects'] });
      void qc.invalidateQueries({ queryKey: ['public-bootstrap'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      navigate('/admin/projects');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  if (!isNew && isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement du projet...
      </div>
    );
  }

  return (
    <form onSubmit={(e) => handleSave(e)} noValidate className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-electric dark:hover:text-cyanaccent"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Retour aux projets
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {isNew ? 'Nouveau projet' : `Modifier : ${form.title}`}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="secondary"
            loading={saving}
            onClick={(e) => handleSave(e, false)}
          >
            Enregistrer en brouillon
          </Button>
          <Button type="submit" loading={saving}>
            <Save className="h-4 w-4" />
            {isNew ? 'Créer le projet' : 'Enregistrer'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-8">
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Informations principales</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Titre *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Slug (URL SEO)</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    update('slug', slugifyClient(e.target.value));
                  }}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Description courte *</label>
              <textarea
                rows={3}
                required
                value={form.shortDescription}
                onChange={(e) => update('shortDescription', e.target.value)}
                className="input-field"
              />
            </div>

            <SimpleTextEditor
              label="Description complète"
              value={form.fullDescription}
              onChange={(v) => update('fullDescription', v)}
              rows={5}
            />

            <SimpleTextEditor
              label="Problématique"
              value={form.problem}
              onChange={(v) => update('problem', v)}
              rows={4}
            />

            <SimpleTextEditor
              label="Solution apportée"
              value={form.solution}
              onChange={(v) => update('solution', v)}
              rows={4}
            />
          </section>

          <section className="surface-card space-y-5 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Listes structurées</h2>
            <TagListInput
              label="Objectifs"
              values={form.objectives}
              onChange={(v) => update('objectives', v)}
            />
            <TagListInput
              label="Fonctionnalités"
              values={form.features}
              onChange={(v) => update('features', v)}
            />
            <TagListInput
              label="Contributions réalisées"
              values={form.contributions}
              onChange={(v) => update('contributions', v)}
            />
            <TagListInput
              label="Technologies"
              values={form.technologies}
              onChange={(v) => update('technologies', v)}
            />
          </section>

          <section className="surface-card space-y-5 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Galerie de captures</h2>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-theme px-3.5 py-2 text-xs font-medium transition hover:border-electric/50">
                {uploadingGallery ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                Importer plusieurs images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleGalleryUpload(e.target.files)}
                />
              </label>
            </div>

            {form.gallery.length === 0 ? (
              <p className="rounded-xl border border-dashed border-theme py-8 text-center text-xs text-muted">
                Aucune capture dans la galerie pour le moment.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {form.gallery.map((img, idx) => (
                  <div key={`${img.url}-${idx}`} className="overflow-hidden rounded-xl border border-theme">
                    <div className="relative aspect-[16/10] bg-slate-900">
                      <img
                        src={resolveMediaUrl(img.url)}
                        alt={img.alt || ''}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'gallery',
                            form.gallery.filter((_, i) => i !== idx),
                          )
                        }
                        className="absolute right-2 top-2 rounded-lg bg-black/70 p-1.5 text-white hover:bg-rose-600"
                        aria-label="Retirer de la galerie"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={img.caption || ''}
                      onChange={(e) => {
                        const next = [...form.gallery];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        update('gallery', next);
                      }}
                      placeholder="Légende facultative"
                      className="w-full border-t border-theme bg-transparent px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6 lg:col-span-4">
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Image de couverture</h2>
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-theme bg-[#071426]">
              {form.coverImage?.url ? (
                <img
                  src={resolveMediaUrl(form.coverImage.url)}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  Aucune image importée
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-theme px-3 py-2 text-xs font-medium hover:border-electric/50">
                {uploadingCover ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {form.coverImage?.url ? 'Remplacer' : 'Importer'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleCoverUpload(e.target.files?.[0])}
                />
              </label>
              {form.coverImage?.url && (
                <button
                  type="button"
                  onClick={() => update('coverImage', null)}
                  className="rounded-xl border border-theme px-3 py-2 text-xs text-rose-500 hover:bg-rose-500/10"
                >
                  Retirer
                </button>
              )}
            </div>
          </section>

          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Classification & statut</h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Catégorie</label>
              <select
                value={form.category}
                onChange={(e) => update('category', e.target.value as ProjectCategory)}
                className="input-field"
              >
                <option value="web-development">Développement Web</option>
                <option value="data-ai">Data & Intelligence Artificielle</option>
                <option value="business-solutions">Solutions métier</option>
                <option value="ui-ux-design">UI/UX Design</option>
                <option value="prototypes-concepts">Prototypes & Concepts</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Statut</label>
              <select
                value={form.status}
                onChange={(e) => update('status', e.target.value as ProjectStatus)}
                className="input-field"
              >
                <option value="deployed">Déployé</option>
                <option value="completed">Réalisé</option>
                <option value="developed-not-deployed">Développé, non déployé</option>
                <option value="prototype">Prototype</option>
                <option value="conceptual">Projet conceptuel</option>
                <option value="concept-not-deployed">Concept non déployé</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Libellé personnalisé (optionnel)</label>
              <input
                type="text"
                value={form.statusLabel}
                onChange={(e) => update('statusLabel', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Nature de la participation</label>
              <input
                type="text"
                value={form.participationType}
                onChange={(e) => update('participationType', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Mon rôle</label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => update('role', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Mention obligatoire / disclaimer</label>
              <textarea
                rows={2}
                value={form.disclaimer}
                onChange={(e) => update('disclaimer', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Note complémentaire</label>
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => update('note', e.target.value)}
                className="input-field"
              />
            </div>
          </section>

          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Liens & visibilité</h2>
            <div>
              <label className="mb-1.5 block text-sm font-medium">URL de démonstration</label>
              <input
                type="text"
                inputMode="url"
                value={form.demoUrl}
                onChange={(e) => update('demoUrl', e.target.value)}
                placeholder="https://..."
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">URL GitHub</label>
              <input
                type="text"
                inputMode="url"
                value={form.githubUrl}
                onChange={(e) => update('githubUrl', e.target.value)}
                placeholder="https://github.com/..."
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Priorité</label>
                <input
                  type="number"
                  value={form.priority}
                  onChange={(e) => update('priority', Number(e.target.value))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Ordre</label>
                <input
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) => update('displayOrder', Number(e.target.value))}
                  className="input-field"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => update('isPublished', e.target.checked)}
                className="h-4 w-4 rounded accent-[#2563EB]"
              />
              Publié sur le site public
            </label>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => update('isFeatured', e.target.checked)}
                className="h-4 w-4 rounded accent-[#2563EB]"
              />
              Projet mis en avant (Accueil)
            </label>

            <label className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={form.isCaseStudy}
                onChange={(e) => update('isCaseStudy', e.target.checked)}
                className="h-4 w-4 rounded accent-[#2563EB]"
              />
              Afficher en mode étude de cas
            </label>
          </section>
        </div>
      </div>
    </form>
  );
}
