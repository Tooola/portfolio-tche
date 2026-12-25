import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, KeyRound, MailCheck, AlertTriangle, History } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { cn, formatDateTimeFr } from '../../utils/helpers';

export function AdminAccountPage() {
  const { admin, refreshSession } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loadingPwd, setLoadingPwd] = useState(false);

  const [otpPassword, setOtpPassword] = useState('');
  const [loadingOtp, setLoadingOtp] = useState(false);

  const { data: auditData } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: adminApi.getAuditLogs,
  });

  const emailConfigured = auditData?.emailConfigured ?? false;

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
    setLoadingPwd(true);
    try {
      await adminApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      void qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      toast.success('Mot de passe modifié avec succès.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setLoadingPwd(false);
    }
  };

  const handleToggleOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingOtp(true);
    try {
      const target = !admin?.otpEnabled;
      const res = await adminApi.toggleOtp({ enabled: target, currentPassword: otpPassword });
      setOtpPassword('');
      await refreshSession();
      void qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      toast.success(res.message || 'Paramètre 2FA mis à jour.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setLoadingOtp(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Sécurité du compte</h1>
        <p className="mt-1 text-sm text-muted">
          Session active, double authentification par e-mail (OTP), mot de passe et journal d’audit.
        </p>
      </div>

      {/* Active session */}
      <section className="surface-card rounded-2xl p-6 space-y-3 text-sm">
        <div className="flex items-center gap-2.5 text-electric dark:text-cyanaccent">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Session active
          </h2>
        </div>
        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-muted">Nom</p>
            <p className="font-medium">{admin?.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted">E-mail</p>
            <p className="truncate font-medium">{admin?.email}</p>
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

      {/* Email OTP 2FA */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MailCheck className="h-5 w-5 text-electric dark:text-cyanaccent" />
            <h2 className="font-display text-lg font-bold">
              Double authentification par e-mail (OTP)
            </h2>
          </div>
          <span
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-semibold',
              admin?.otpEnabled
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-theme bg-slate-500/10 text-muted',
            )}
          >
            {admin?.otpEnabled ? 'Activée' : 'Désactivée'}
          </span>
        </div>

        <p className="text-sm text-secondary-theme">
          Lorsque cette option est activée, un code à usage unique de <strong>6 chiffres</strong>{' '}
          (valide 10 minutes, haché SHA-256 côté serveur) est exigé par e-mail à chaque connexion.
        </p>

        {!emailConfigured && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Aucun fournisseur d’e-mail détecté côté serveur. Ajoutez{' '}
              <code className="font-mono font-semibold">RESEND_API_KEY</code> (recommandé sur
              Render) ou les variables <code className="font-mono font-semibold">SMTP_*</code> pour
              activer l’OTP par e-mail et les alertes contact instantanées.
            </p>
          </div>
        )}

        <form onSubmit={handleToggleOtp} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-muted">
              Confirmez votre mot de passe actuel
            </label>
            <input
              type="password"
              required
              value={otpPassword}
              onChange={(e) => setOtpPassword(e.target.value)}
              placeholder="••••••••••"
              className="input-field"
            />
          </div>
          <Button
            type="submit"
            variant={admin?.otpEnabled ? 'danger' : 'primary'}
            loading={loadingOtp}
          >
            {admin?.otpEnabled ? 'Désactiver l’OTP' : 'Activer l’OTP par e-mail'}
          </Button>
        </form>
      </section>

      {/* Change password */}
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
          <div className="grid gap-4 sm:grid-cols-2">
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
              <label className="mb-1 block text-sm font-medium">Confirmer</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <Button type="submit" loading={loadingPwd}>
            Mettre à jour le mot de passe
          </Button>
        </form>
      </section>

      {/* Audit log */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2.5 border-b border-theme px-6 py-4">
          <History className="h-5 w-5 text-electric dark:text-cyanaccent" />
          <h2 className="font-display text-lg font-bold">Journal de sécurité (Audit Log)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead className="border-b border-theme bg-slate-500/[0.04] text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Événement</th>
                <th className="px-4 py-3 font-semibold">Détails</th>
                <th className="px-4 py-3 font-semibold">Compte</th>
                <th className="px-5 py-3 text-right font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {(auditData?.logs ?? []).map((log) => (
                <tr key={log._id}>
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        'inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold',
                        log.status === 'danger' && 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
                        log.status === 'warning' && 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                        log.status === 'success' && 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
                      )}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-secondary-theme">{log.details}</td>
                  <td className="px-4 py-3 text-muted">{log.email || '—'}</td>
                  <td className="px-5 py-3 text-right text-xs text-muted whitespace-nowrap">
                    {formatDateTimeFr(log.createdAt)}
                  </td>
                </tr>
              ))}
              {(auditData?.logs ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-xs text-muted">
                    Aucun événement de sécurité enregistré pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
