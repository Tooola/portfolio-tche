import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Save } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { TagListInput } from '../../components/ui/TagListInput';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import type { Experience } from '../../types';

const EMPTY_EXP: Omit<Experience, '_id'> = {
  organization: '',
  role: '',
  period: '',
  location: '',
  type: 'Expérience professionnelle',
  description: '',
  responsibilities: [],
  contributions: [],
  technologies: [],
  periodNote: '',
  isPublished: true,
  displayOrder: 0,
};

export function AdminExperiencesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Experience, '_id'>>(EMPTY_EXP);

  const { data: items, isLoading } = useQuery({
    queryKey: ['admin-experiences'],
    queryFn: adminApi.listExperiences,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      editingId ? adminApi.updateExperience(editingId, form) : adminApi.createExperience(form),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-experiences'] });
      void qc.invalidateQueries({ queryKey: ['public-experiences'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast.success(editingId ? 'Expérience mise à jour.' : 'Expérience ajoutée.');
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteExperience(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-experiences'] });
      void qc.invalidateQueries({ queryKey: ['public-experiences'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast.success('Expérience supprimée.');
    },
  });

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_EXP, displayOrder: (items?.length ?? 0) + 1 });
    setModalOpen(true);
  };

  const openEdit = (item: Experience) => {
    setEditingId(item._id);
    setForm({
      organization: item.organization,
      role: item.role,
      period: item.period,
      location: item.location,
      type: item.type,
      description: item.description,
      responsibilities: item.responsibilities || [],
      contributions: item.contributions || [],
      technologies: item.technologies || [],
      periodNote: item.periodNote || '',
      isPublished: item.isPublished,
      displayOrder: item.displayOrder,
    });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Expériences</h1>
          <p className="mt-1 text-sm text-muted">
            Ajoutez et ordonnez vos expériences professionnelles et pédagogiques.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> Ajouter une expérience
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <div className="space-y-4">
          {(items ?? []).map((exp) => (
            <div
              key={exp._id}
              className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-electric dark:text-cyanaccent">
                    #{exp.displayOrder}
                  </span>
                  <h3 className="font-display text-lg font-bold">{exp.organization}</h3>
                  {!exp.isPublished && (
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                      Masquée
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-secondary-theme">{exp.role}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {exp.period || exp.periodNote || 'Période non renseignée'} · {exp.type}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(exp)}>
                  <Pencil className="h-3.5 w-3.5" /> Modifier
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm(`Supprimer « ${exp.organization} » ?`)) {
                      deleteMutation.mutate(exp._id);
                    }
                  }}
                  className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Modifier l'expérience" : 'Ajouter une expérience'}
        maxWidth="2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Organisation *</label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Poste / Fonction *</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Période</label>
              <input
                type="text"
                placeholder="ex. 2024 – Présent"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Type d’expérience</label>
              <input
                type="text"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Lieu</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Ordre d’affichage</label>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>

          <TagListInput
            label="Responsabilités"
            values={form.responsibilities}
            onChange={(v) => setForm({ ...form, responsibilities: v })}
          />
          <TagListInput
            label="Contributions"
            values={form.contributions}
            onChange={(v) => setForm({ ...form, contributions: v })}
          />
          <TagListInput
            label="Technologies utilisées"
            values={form.technologies}
            onChange={(v) => setForm({ ...form, technologies: v })}
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="h-4 w-4 accent-[#2563EB]"
            />
            Publier sur le site public
          </label>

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
