import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Pencil, Save, FolderPlus } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import type { SkillCategory } from '../../types';

export function AdminSkillsPage() {
  const qc = useQueryClient();
  const toast = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-skills'],
    queryFn: adminApi.listSkills,
  });

  const categories = data?.categories ?? [];
  const skills = data?.skills ?? [];

  const [catModal, setCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState<SkillCategory | null>(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', icon: 'code', displayOrder: 0 });
  const [newSkillText, setNewSkillText] = useState<Record<string, string>>({});

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['admin-skills'] });
    void qc.invalidateQueries({ queryKey: ['public-skills'] });
    void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const saveCatMutation = useMutation({
    mutationFn: () =>
      editingCat
        ? adminApi.updateSkillCategory(editingCat._id, { ...catForm, isPublished: true })
        : adminApi.createSkillCategory({ ...catForm, isPublished: true }),
    onSuccess: () => {
      invalidate();
      toast.success(editingCat ? 'Catégorie mise à jour.' : 'Catégorie créée.');
      setCatModal(false);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const deleteCatMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteSkillCategory(id),
    onSuccess: () => {
      invalidate();
      toast.success('Catégorie supprimée.');
    },
  });

  const addSkillMutation = useMutation({
    mutationFn: ({ categoryId, name }: { categoryId: string; name: string }) =>
      adminApi.createSkill({
        category: categoryId,
        name,
        description: '',
        displayOrder: skills.filter((s) => s.category === categoryId).length + 1,
        isPublished: true,
      }),
    onSuccess: (_data, vars) => {
      invalidate();
      setNewSkillText((prev) => ({ ...prev, [vars.categoryId]: '' }));
      toast.success('Compétence ajoutée.');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Erreur.'),
  });

  const deleteSkillMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteSkill(id),
    onSuccess: () => {
      invalidate();
      toast.success('Compétence retirée.');
    },
  });

  const openNewCat = () => {
    setEditingCat(null);
    setCatForm({ name: '', description: '', icon: 'code', displayOrder: categories.length + 1 });
    setCatModal(true);
  };

  const openEditCat = (cat: SkillCategory) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name,
      description: cat.description,
      icon: cat.icon,
      displayOrder: cat.displayOrder,
    });
    setCatModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Compétences techniques</h1>
          <p className="mt-1 text-sm text-muted">
            Organisez vos compétences par catégorie sans pourcentages arbitraires.
          </p>
        </div>
        <Button onClick={openNewCat}>
          <FolderPlus className="h-4 w-4" /> Nouvelle catégorie
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {categories.map((cat) => {
            const catSkills = skills.filter((s) => s.category === cat._id);
            return (
              <section key={cat._id} className="surface-card flex flex-col rounded-2xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold">{cat.name}</h2>
                    {cat.description && <p className="mt-1 text-xs text-muted">{cat.description}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEditCat(cat)}
                      className="rounded-lg p-1.5 text-muted hover:bg-slate-500/10 hover:text-electric"
                      aria-label="Modifier la catégorie"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Supprimer « ${cat.name} » et ses compétences ?`)) {
                          deleteCatMutation.mutate(cat._id);
                        }
                      }}
                      className="rounded-lg p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-500"
                      aria-label="Supprimer la catégorie"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {catSkills.map((skill) => (
                    <span
                      key={skill._id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-theme bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium"
                    >
                      {skill.name}
                      <button
                        type="button"
                        onClick={() => deleteSkillMutation.mutate(skill._id)}
                        className="text-muted hover:text-rose-500"
                        aria-label={`Supprimer ${skill.name}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {catSkills.length === 0 && (
                    <p className="text-xs italic text-muted">Aucune compétence dans cette catégorie.</p>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = (newSkillText[cat._id] || '').trim();
                    if (!text) return;
                    addSkillMutation.mutate({ categoryId: cat._id, name: text });
                  }}
                  className="mt-5 flex gap-2 border-t border-theme pt-4"
                >
                  <input
                    type="text"
                    value={newSkillText[cat._id] || ''}
                    onChange={(e) =>
                      setNewSkillText((prev) => ({ ...prev, [cat._id]: e.target.value }))
                    }
                    placeholder="Ajouter une compétence..."
                    className="input-field flex-1"
                  />
                  <Button type="submit" size="sm" variant="secondary">
                    <Plus className="h-4 w-4" />
                  </Button>
                </form>
              </section>
            );
          })}
        </div>
      )}

      <Modal
        open={catModal}
        onClose={() => setCatModal(false)}
        title={editingCat ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCatMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-sm font-medium">Nom *</label>
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              rows={2}
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Icône</label>
              <select
                value={catForm.icon}
                onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                className="input-field"
              >
                <option value="code">Code</option>
                <option value="brain">IA / Data</option>
                <option value="layout">UI/UX</option>
                <option value="server">Serveur / Infra</option>
                <option value="layers">Générique</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Ordre</label>
              <input
                type="number"
                value={catForm.displayOrder}
                onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCatModal(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={saveCatMutation.isPending}>
              <Save className="h-4 w-4" /> Enregistrer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
