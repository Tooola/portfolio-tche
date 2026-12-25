import { useState } from 'react';
import { ShieldCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { formatDateTimeFr } from '../../utils/helpers';

export function AdminAccountPage() {
  const { admin } = useAuth();
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      toast.error('Le nouveau mot de passe doit contenir au moins 10 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      await adminApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Mot de passe modifié avec succès.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Sécurité du compte</h1>
        <p className="mt-1 text-sm text-muted">
          Informations de session et mise à jour du mot de passe administrateur.
        </p>
      </div>

      <section className="surface-card rounded-2xl p-6 space-y-3 text-sm">
        <div className="flex items-center gap-2.5 text-electric dark:text-cyanaccent">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Session active
          </h2>
        </div>
        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted">Nom</p>
            <p className="font-medium">{admin?.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted">E-mail</p>
            <p className="font-medium">{admin?.email}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Rôle</p>
            <p className="font-medium uppercase">{admin?.role}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Dernière connexion</p>
            <p className="font-medium">
              {admin?.lastLoginAt ? formatDateTimeFr(admin.lastLoginAt) : 'Première session'}
            </p>
          </div>
        </div>
      </section>

      <section className="surface-card rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-electric dark:text-cyanaccent" />
          <h2 className="font-display text-lg font-bold">Changer le mot de passe</h2>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Mot de passe actuel</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Nouveau mot de passe</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 10 caractères"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
            />
          </div>
          <Button type="submit" loading={loading}>
            Mettre à jour le mot de passe
          </Button>
        </form>
      </section>
    </div>
  );
}
