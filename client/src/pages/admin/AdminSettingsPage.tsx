import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { TagListInput } from '../../components/ui/TagListInput';
import { useToast } from '../../context/ToastContext';
import { normalizeOptionalUrl } from '../../utils/helpers';
import type { SiteSettings } from '../../types';

export function AdminSettingsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminApi.getSettings,
  });

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement des paramètres...
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: SiteSettings = {
        ...form,
        contactEmail: (form.contactEmail || '').trim(),
        linkedin: normalizeOptionalUrl(form.linkedin),
        github: normalizeOptionalUrl(form.github),
        whatsapp: (form.whatsapp || '').trim(),
      };
      const res = await adminApi.updateSettings(payload);
      setForm(res.data);
      void qc.invalidateQueries({ queryKey: ['admin-settings'] });
      void qc.invalidateQueries({ queryKey: ['public-settings'] });
      void qc.invalidateQueries({ queryKey: ['public-bootstrap'] });
      toast.success('Paramètres du site enregistrés.');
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
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Paramètres & SEO</h1>
          <p className="mt-1 text-sm text-muted">
            Thème par défaut, métadonnées SEO, coordonnées et bouton WhatsApp flottant.
          </p>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" /> Enregistrer
        </Button>
      </div>

      <section className="surface-card space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold">Identité SEO & affichage</h2>
        <div>
          <label className="mb-1 block text-sm font-medium">Titre global du site</label>
          <input
            type="text"
            required
            value={form.siteTitle}
            onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Phrase d’accroche (tagline)</label>
          <input
            type="text"
            value={form.siteTagline}
            onChange={(e) => setForm({ ...form, siteTagline: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Méta-description SEO</label>
          <textarea
            rows={3}
            value={form.metaDescription}
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            className="input-field"
          />
        </div>
        <TagListInput
          label="Mots-clés SEO"
          values={form.metaKeywords}
          onChange={(v) => setForm({ ...form, metaKeywords: v })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Thème par défaut</label>
            <select
              value={form.defaultTheme}
              onChange={(e) =>
                setForm({ ...form, defaultTheme: e.target.value as 'dark' | 'light' })
              }
              className="input-field"
            >
              <option value="dark">Dark Mode (principal)</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.availabilityEnabled}
                onChange={(e) => setForm({ ...form, availabilityEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#2563EB]"
              />
              Afficher le badge de disponibilité dans le Hero
            </label>
          </div>
        </div>
      </section>

      <section className="surface-card space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold">Carrousel Hero & Bannières Événementielles</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.heroCarouselAutoplay ?? true}
              onChange={(e) => setForm({ ...form, heroCarouselAutoplay: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Défilement automatique du carrousel
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.heroIncludeDefaultSlide ?? true}
              onChange={(e) => setForm({ ...form, heroIncludeDefaultSlide: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Conserver le Hero principal dans le carrousel
          </label>
          <div>
            <label className="mb-1 block text-sm font-medium">Intervalle entre slides (secondes)</label>
            <input
              type="number"
              min={3}
              max={30}
              value={Math.round((form.heroCarouselIntervalMs ?? 6500) / 1000)}
              onChange={(e) =>
                setForm({
                  ...form,
                  heroCarouselIntervalMs: Math.min(30, Math.max(3, Number(e.target.value) || 6)) * 1000,
                })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Fuseau horaire de programmation</label>
            <select
              value={form.heroTimezone || 'Africa/Porto-Novo'}
              onChange={(e) => setForm({ ...form, heroTimezone: e.target.value })}
              className="input-field"
            >
              <option value="Africa/Porto-Novo">Africa/Porto-Novo (UTC+1 — Bénin)</option>
              <option value="Europe/Paris">Europe/Paris (UTC+1/+2)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
      </section>

      <section className="surface-card space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold">Contact & réseaux sociaux</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Adresse e-mail publique</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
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
            <label className="mb-1 block text-sm font-medium">WhatsApp (numéro ou lien wa.me)</label>
            <input
              type="text"
              placeholder="+229..."
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.whatsappEnabled}
                onChange={(e) => setForm({ ...form, whatsappEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#2563EB]"
              />
              Activer le bouton WhatsApp flottant
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Message WhatsApp pré-rempli</label>
            <input
              type="text"
              value={form.whatsappDefaultMessage}
              onChange={(e) => setForm({ ...form, whatsappDefaultMessage: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">URL LinkedIn</label>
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
            <label className="mb-1 block text-sm font-medium">URL GitHub</label>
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
        <div>
          <label className="mb-1 block text-sm font-medium">Texte du pied de page</label>
          <textarea
            rows={2}
            value={form.footerText}
            onChange={(e) => setForm({ ...form, footerText: e.target.value })}
            className="input-field"
          />
        </div>
      </section>
    </form>
  );
}
