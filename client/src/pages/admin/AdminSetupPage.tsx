import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../services/adminApi';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export function AdminSetupPage() {
  const { admin, needsSetup, loading, setup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [tokenRequired, setTokenRequired] = useState(false);
  const [name, setName] = useState('FAYOMI Jésutola Ezéchias');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Initialisation CMS — FAYOMI';
    adminApi
      .getSetupStatus()
      .then((s) => setTokenRequired(s.setupTokenRequired))
      .catch(() => {});
  }, []);

  if (!loading && admin) {
    return <Navigate to="/admin" replace />;
  }

  if (!loading && !needsSetup) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 10) {
      setError('Le mot de passe doit contenir au moins 10 caractères.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setSubmitting(true);
    try {
      await setup({ name: name.trim(), email: email.trim(), password, setupToken: setupToken.trim() });
      toast.success('Compte administrateur initialisé avec succès.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création du compte.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pb-24 pt-10">
      <div className="bg-hero-radial-light dark:bg-hero-radial-dark pointer-events-none absolute inset-0" />
      <div className="surface-card relative w-full max-w-lg rounded-3xl p-8 shadow-card sm:p-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-electric dark:hover:text-cyanaccent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour au portfolio
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">Configuration initiale du CMS</h1>
            <p className="text-xs text-muted">
              Créez le premier compte administrateur (verrouillé après création).
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">Nom complet</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Adresse e-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@domaine.com"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Mot de passe</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 10 caractères"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Confirmation</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répétez"
                className="input-field"
              />
            </div>
          </div>

          {tokenRequired && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Jeton d’initialisation (ADMIN_SETUP_TOKEN)
              </label>
              <input
                type="password"
                required
                value={setupToken}
                onChange={(e) => setSetupToken(e.target.value)}
                placeholder="Saisissez le jeton configuré côté serveur"
                className="input-field"
              />
            </div>
          )}

          <Button type="submit" size="lg" loading={submitting} className="w-full mt-2">
            Créer le compte administrateur
          </Button>
        </form>
      </div>
    </div>
  );
}
