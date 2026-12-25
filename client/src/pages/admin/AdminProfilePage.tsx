import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Upload, FileText, Trash2, Loader2 } from 'lucide-react';
import { adminApi, toMediaRef } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { TagListInput } from '../../components/ui/TagListInput';
import { useToast } from '../../context/ToastContext';
import { normalizeOptionalUrl, resolveMediaUrl } from '../../utils/helpers';
import type { Profile } from '../../types';

export function AdminProfilePage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [uploadingLogoDark, setUploadingLogoDark] = useState(false);
  const [uploadingLogoLight, setUploadingLogoLight] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: adminApi.getProfile,
  });

  useEffect(() => {
    if (profile) {
      setForm(profile);
    }
  }, [profile]);

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement du profil...
      </div>
    );
  }

  const handlePhotoUpload = async (file?: File) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const asset = await adminApi.uploadImage(file, 'profile');
      setForm((prev) => (prev ? { ...prev, photo: toMediaRef(asset, prev.fullName) } : prev));
      toast.success('Photo importée. Pensez à enregistrer le profil.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCvUpload = async (file?: File) => {
    if (!file) return;
    setUploadingCv(true);
    try {
      const asset = await adminApi.uploadCv(file);
      setForm((prev) => (prev ? { ...prev, cv: toMediaRef(asset, 'CV PDF') } : prev));
      toast.success('CV PDF importé. Pensez à enregistrer le profil.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setUploadingCv(false);
    }
  };

  const handleLogoUpload = async (variant: 'dark' | 'light', file?: File) => {
    if (!file) return;
    if (variant === 'dark') setUploadingLogoDark(true);
    else setUploadingLogoLight(true);
    try {
      const asset = await adminApi.uploadImage(file, 'brand');
      setForm((prev) =>
        prev
          ? {
              ...prev,
              [variant === 'dark' ? 'logoDark' : 'logoLight']: toMediaRef(
                asset,
                `${prev.brandName} logo ${variant}`,
              ),
            }
          : prev,
      );
      toast.success(
        `Logo ${variant === 'dark' ? 'mode sombre' : 'mode clair'} importé. Cliquez sur Enregistrer.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l’import.');
    } finally {
      if (variant === 'dark') setUploadingLogoDark(false);
      else setUploadingLogoLight(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Profile = {
        ...form,
        email: (form.email || '').trim(),
        linkedin: normalizeOptionalUrl(form.linkedin),
        github: normalizeOptionalUrl(form.github),
        whatsapp: (form.whatsapp || '').trim(),
        location: (form.location || '').trim(),
      };
      const res = await adminApi.updateProfile(payload);
      setForm(res.data);
      void qc.invalidateQueries({ queryKey: ['admin-profile'] });
      void qc.invalidateQueries({ queryKey: ['public-profile'] });
      void qc.invalidateQueries({ queryKey: ['public-bootstrap'] });
      toast.success('Profil enregistré et synchronisé sur le site public.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Profil professionnel & CV</h1>
          <p className="mt-1 text-sm text-muted">
            Importez votre photographie, votre CV PDF et éditez votre présentation publique.
          </p>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" /> Enregistrer les modifications
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          {/* Portrait */}
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Photographie professionnelle</h2>
            <div className="aspect-[4/5] overflow-hidden rounded-xl border border-theme bg-[#071426]">
              {form.photo?.url ? (
                <img
                  src={resolveMediaUrl(form.photo.url)}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate-400">
                  Aucune photo importée
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-theme px-3 py-2 text-xs font-medium hover:border-electric/50">
                {uploadingPhoto ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {form.photo?.url ? 'Remplacer' : 'Importer une photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                />
              </label>
              {form.photo?.url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photo: null })}
                  className="rounded-xl border border-theme px-3 py-2 text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </section>

          {/* CV PDF */}
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Curriculum Vitae (PDF)</h2>
            {form.cv?.url ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-theme bg-[var(--bg-primary)] p-3 text-xs">
                <a
                  href={resolveMediaUrl(form.cv.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 truncate font-medium text-electric hover:underline dark:text-cyanaccent"
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{form.cv.filename || 'CV.pdf'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, cv: null })}
                  className="text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-theme p-4 text-center text-xs text-muted">
                Aucun CV PDF importé.
              </p>
            )}
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-theme px-3 py-2.5 text-xs font-medium hover:border-electric/50">
              {uploadingCv ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {form.cv?.url ? 'Remplacer le CV PDF' : 'Importer un CV PDF'}
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => handleCvUpload(e.target.files?.[0])}
              />
            </label>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-8">
          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Identité, logo & accroche</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="mb-1 block text-sm font-medium">Nom complet</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Nom du logo / Marque</label>
                <input
                  type="text"
                  required
                  value={form.brandName}
                  onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Monogramme (si pas d’image)</label>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="F"
                  value={form.logoMarkLetter || ''}
                  onChange={(e) => setForm({ ...form, logoMarkLetter: e.target.value.toUpperCase() })}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-theme bg-[var(--bg-primary)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Logo image — Mode Sombre
                </p>
                <div className="mt-3 flex h-16 items-center justify-center rounded-lg border border-theme bg-[#071426] p-2">
                  {form.logoDark?.url ? (
                    <img
                      src={resolveMediaUrl(form.logoDark.url)}
                      alt="Logo mode sombre"
                      className="max-h-12 object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">Monogramme dégradé par défaut</span>
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-theme px-3 py-1.5 text-xs font-medium hover:border-electric/50">
                    {uploadingLogoDark ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {form.logoDark?.url ? 'Remplacer' : 'Importer'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleLogoUpload('dark', e.target.files?.[0])}
                    />
                  </label>
                  {form.logoDark?.url && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, logoDark: null })}
                      className="rounded-lg border border-theme px-2.5 py-1.5 text-rose-500 hover:bg-rose-500/10"
                      aria-label="Retirer le logo mode sombre"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-theme bg-[var(--bg-primary)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Logo image — Mode Clair
                </p>
                <div className="mt-3 flex h-16 items-center justify-center rounded-lg border border-slate-200 bg-white p-2">
                  {form.logoLight?.url ? (
                    <img
                      src={resolveMediaUrl(form.logoLight.url)}
                      alt="Logo mode clair"
                      className="max-h-12 object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-500">Utilise le logo sombre / monogramme</span>
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-theme px-3 py-1.5 text-xs font-medium hover:border-electric/50">
                    {uploadingLogoLight ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {form.logoLight?.url ? 'Remplacer' : 'Importer'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleLogoUpload('light', e.target.files?.[0])}
                    />
                  </label>
                  {form.logoLight?.url && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, logoLight: null })}
                      className="rounded-lg border border-theme px-2.5 py-1.5 text-rose-500 hover:bg-rose-500/10"
                      aria-label="Retirer le logo mode clair"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Titre professionnel</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Accroche du Hero</label>
              <textarea
                rows={2}
                required
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Présentation éditoriale</label>
              <textarea
                rows={3}
                value={form.editorialIntro}
                onChange={(e) => setForm({ ...form, editorialIntro: e.target.value })}
                className="input-field"
              />
            </div>

            <TagListInput
              label="Domaines clés (Hero)"
              values={form.shortDomains}
              onChange={(v) => setForm({ ...form, shortDomains: v })}
            />
          </section>

          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Biographie & vision</h2>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Paragraphes de biographie (un par bloc séparé d’une ligne vide)
              </label>
              <textarea
                rows={8}
                value={(form.biography || []).join('\n\n')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    biography: e.target.value
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Vision professionnelle</label>
              <textarea
                rows={3}
                value={form.vision}
                onChange={(e) => setForm({ ...form, vision: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Engagement pédagogique & jurys</label>
              <textarea
                rows={3}
                value={form.pedagogySummary}
                onChange={(e) => setForm({ ...form, pedagogySummary: e.target.value })}
                className="input-field"
              />
            </div>
          </section>

          <section className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold">Disponibilité & coordonnées</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.availability.available}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      availability: { ...form.availability, available: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Actuellement disponible
              </label>
              <div>
                <label className="mb-1 block text-sm font-medium">Badge de disponibilité</label>
                <input
                  type="text"
                  value={form.availability.label}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      availability: { ...form.availability, label: e.target.value },
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Localisation</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">E-mail de contact</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">WhatsApp (numéro ou lien)</label>
                <input
                  type="text"
                  placeholder="+229..."
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">LinkedIn (URL)</label>
                <input
                  type="text"
                  inputMode="url"
                  placeholder="https://linkedin.com/in/..."
                  value={form.linkedin}
                  onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">GitHub (URL)</label>
                <input
                  type="text"
                  inputMode="url"
                  placeholder="https://github.com/..."
                  value={form.github}
                  onChange={(e) => setForm({ ...form, github: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
