import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Save } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { EDUCATION_CATEGORY_LABELS, normalizeOptionalUrl } from '../../utils/helpers';
import type { Education, EducationCategory } from '../../types';

const EMPTY_EDU: Omit<Education, '_id'> = {
  title: '',
  institution: '',
  period: '',
  category: 'diploma',
  status: '',
  description: '',
  isEditableNotice: '',
  credentialUrl: '',
  isPublished: true,
  displayOrder: 0,
};

export function AdminEducationPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Education, '_id'>>(EMPTY_EDU);

  const { data: items, isLoading } = useQuery({
    queryKey: ['admin-education'],
    queryFn: adminApi.listEducation,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        credentialUrl: normalizeOptionalUrl(form.credentialUrl),
      };
      return editingId ? adminApi.updateEducation(editingId, payload) : adminApi.createEducation(payload);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-education'] });
      void qc.invalidateQueries({ queryKey: ['public-education'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast.success(editingId ? 'Formation mise à jour.' : 'Formation ajoutée.');
      setOpen(false);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteEducation(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-education'] });
      void qc.invalidateQueries({ queryKey: ['public-education'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast.success('Formation supprimée.');
    },
  });

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_EDU, displayOrder: (items?.length ?? 0) + 1 });
    setOpen(true);
  };

  const openEdit = (item: Education) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      institution: item.institution,
      period: item.period,
      category: item.category,
      status: item.status,
      description: item.description,
      isEditableNotice: item.isEditableNotice || '',
      credentialUrl: item.credentialUrl || '',
      isPublished: item.isPublished,
      displayOrder: item.displayOrder,
    });
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Formations & certifications</h1>
          <p className="mt-1 text-sm text-muted">
            Gérez vos diplômes, certifications, attestations, séminaires et formations.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> Ajouter une formation
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : (
        <div className="space-y-4">
          {(items ?? []).map((edu) => (
            <div
              key={edu._id}
              className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-electric dark:text-cyanaccent">
                    {EDUCATION_CATEGORY_LABELS[edu.category]}
                  </span>
                  <h3 className="font-display text-lg font-bold">{edu.title}</h3>
                </div>
                <p className="mt-1 text-sm text-secondary-theme">
                  {edu.institution || 'Établissement à renseigner'}{' '}
                  {edu.period ? `· ${edu.period}` : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(edu)}>
                  <Pencil className="h-3.5 w-3.5" /> Modifier
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm(`Supprimer « ${edu.title} » ?`)) {
                      deleteMutation.mutate(edu._id);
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
        open={open}
        onClose={() => setOpen(false)}
        title={editingId ? 'Modifier la formation' : 'Ajouter une formation'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-sm font-medium">Intitulé officiel *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Établissement / organisme</label>
              <input
                type="text"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Année / Période</label>
              <input
                type="text"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Type</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as EducationCategory })}
                className="input-field"
              >
                <option value="diploma">Diplôme</option>
                <option value="certification">Certification</option>
                <option value="attestation">Attestation</option>
                <option value="seminar">Séminaire</option>
                <option value="training">Formation complémentaire</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Statut</label>
              <input
                type="text"
                placeholder="ex. Obtenue / En cours"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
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

          <div>
            <label className="mb-1 block text-sm font-medium">Note informative (optionnelle)</label>
            <input
              type="text"
              value={form.isEditableNotice || ''}
              onChange={(e) => setForm({ ...form, isEditableNotice: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">URL du justificatif (optionnelle)</label>
            <input
              type="text"
              inputMode="url"
              value={form.credentialUrl || ''}
              onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
              placeholder="https://..."
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="h-4 w-4 accent-[#2563EB]"
              />
              Publiée
            </label>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" loading={saveMutation.isPending}>
                <Save className="h-4 w-4" /> Enregistrer
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
