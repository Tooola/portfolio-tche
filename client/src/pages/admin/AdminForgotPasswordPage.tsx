import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';

export function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.forgotPassword(email.trim());
      setSent(true);
      if (res.devResetToken) setDevToken(res.devResetToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la demande.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-24 pt-10">
      <div className="surface-card w-full max-w-md rounded-3xl p-8 shadow-card">
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-electric dark:hover:text-cyanaccent"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Retour à la connexion
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-bold">Réinitialisation</h1>
        </div>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                Si un compte correspond à cette adresse e-mail, les instructions de
                réinitialisation ont été générées.
              </p>
            </div>
            {devToken && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
                <p className="font-semibold">Mode développement (SMTP non configuré) :</p>
                <Link
                  to={`/admin/reset-password?token=${devToken}`}
                  className="mt-1 inline-block text-electric underline dark:text-cyanaccent"
                >
                  Ouvrir le lien de réinitialisation
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
                {error}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium">Adresse e-mail administrateur</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domaine.com"
                className="input-field"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Envoyer les instructions
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
